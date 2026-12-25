import React, { useEffect, useId, useRef, useState } from "react";
import { Mic, MessageSquare, Clock, Volume2, ArrowRight, Check } from "lucide-react";
import Logo from "../Logo";
import TrackedLink from "../TrackedLink";
import { SlidingIndicator } from "../ui/Motion";

const DEMO_SCENARIOS = [
  {
    id: "system-design",
    label: "System Design",
    trackHeader: "System Design · Intermediate",
    topicTag: "Caching & Reliability",
    difficulty: "Medium",
    timer: "00:42",
    question:
      "When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?",
    focusNote:
      "Compare read vs. write trade-offs, TTL jitter, and protecting the database during traffic spikes.",
    transcript:
      "I’d choose cache-aside for read-heavy services so only requested keys live in Redis and cache misses don’t slow down writes. To avoid thundering herds when a hot key expires, I’d combine jittered TTLs with per-key request coalescing so only one worker recomputes the value.",
    ctaTopic: "system-design",
    ctaRole: "Backend Engineer",
  },
  {
    id: "coding",
    label: "Coding",
    trackHeader: "DSA & Coding · Intermediate",
    topicTag: "Trees & Graphs",
    difficulty: "Medium",
    timer: "00:36",
    question:
      "How would you detect a cycle in a directed graph, and what are the time and space trade-offs of your approach?",
    focusNote:
      "Walk through state tracking (unvisited, visiting, visited) or Kahn’s topological sort, plus complexity.",
    transcript:
      "I’d run DFS with three states — unvisited, currently on the recursion stack, and fully processed. If we reach a node already on the stack, there is a cycle. That runs in O(V + E) time and O(V) space for the state array and call stack.",
    ctaTopic: "data-structures-algorithms",
    ctaRole: "Software Engineer",
  },
  {
    id: "behavioral",
    label: "Behavioral",
    trackHeader: "Behavioral · STAR Format",
    topicTag: "Ownership & Conflict",
    difficulty: "Standard",
    timer: "00:51",
    question:
      "Tell me about a time you disagreed with a teammate’s technical approach. How did you reach a decision?",
    focusNote:
      "Structure your answer with Situation, Task, Action, and measurable Result — keep it calm and specific.",
    transcript:
      "During a checkout refactor, a teammate wanted to split billing into a separate microservice immediately. I shared latency benchmarks and proposed keeping it modular inside our main service for that release with a clear interface boundary. We shipped two weeks early and cut p95 latency by 18%.",
    ctaTopic: "behavioral-interview",
    ctaRole: "Software Engineer",
  },
];

const STATIC_WAVE_BARS = [14, 24, 38, 20, 46, 30, 42, 18, 34, 22, 44, 26, 16];

/**
 * Interactive preview of the actual PrepSpaces Interview Room.
 * Uses crisp hairline borders, flat neutral surfaces, and #FF6B2C brand accents.
 */
export default function InterviewProductDemo() {
  const [mode, setMode] = useState("voice");
  const [scenarioId, setScenarioId] = useState("system-design");
  const tabBaseId = useId();
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const panelRefs = useRef({});

  useEffect(() => {
    const cleanups = DEMO_SCENARIOS.map((item) => {
      const el = panelRefs.current[item.id];
      if (!el) return () => {};
      const onBeforeMatch = () => setScenarioId(item.id);
      el.addEventListener("beforematch", onBeforeMatch);
      return () => el.removeEventListener("beforematch", onBeforeMatch);
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  const selectScenario = (id, { focusTab = false } = {}) => {
    setScenarioId(id);
    const btn = tabRefs.current[id];
    if (btn) {
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (focusTab) btn.focus();
    }
  };

  const handleScenarioKeyDown = (event, idx) => {
    let nextIdx = -1;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % DEMO_SCENARIOS.length;
    if (event.key === "ArrowLeft")
      nextIdx = (idx - 1 + DEMO_SCENARIOS.length) % DEMO_SCENARIOS.length;
    if (event.key === "Home") nextIdx = 0;
    if (event.key === "End") nextIdx = DEMO_SCENARIOS.length - 1;
    if (nextIdx >= 0) {
      event.preventDefault();
      selectScenario(DEMO_SCENARIOS[nextIdx].id, { focusTab: true });
    }
  };

  return (
    <section
      id="product-demo"
      aria-label="Interactive preview of the PrepSpaces interview room"
      className="space-y-4"
    >
      {/* Clean toolbar above product frame */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Interview preview topics"
          className="relative inline-flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#E5E5E5] self-start sm:self-auto"
        >
          {DEMO_SCENARIOS.map((item, idx) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[item.id] = node;
                }}
                id={`${tabBaseId}-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectScenario(item.id)}
                onKeyDown={(e) => handleScenarioKeyDown(e, idx)}
                className="relative shrink-0 px-3 py-2.5 text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap text-[#555555] hover:text-[#111111] aria-selected:text-[#111111] aria-selected:font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] rounded-t-md"
              >
                {item.label}
              </button>
            );
          })}
          <SlidingIndicator containerRef={tabListRef} activeKey={scenarioId} variant="underline" />
        </div>

        {/* Voice / Text Mode Segmented Control */}
        <div
          role="group"
          aria-label="Preview input mode"
          className="inline-flex items-center rounded-lg border border-[#E5E5E5] bg-white p-0.5 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setMode("voice")}
            aria-pressed={mode === "voice"}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors cursor-pointer ${
              mode === "voice"
                ? "bg-[#111111] text-white"
                : "text-[#555555] hover:text-[#111111]"
            }`}
          >
            <Mic size={13} className={mode === "voice" ? "text-[#FF6B2C]" : ""} aria-hidden="true" />
            <span>Voice mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("text")}
            aria-pressed={mode === "text"}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors cursor-pointer ${
              mode === "text"
                ? "bg-[#111111] text-white"
                : "text-[#555555] hover:text-[#111111]"
            }`}
          >
            <MessageSquare size={13} className={mode === "text" ? "text-[#FF6B2C]" : ""} aria-hidden="true" />
            <span>Text mode</span>
          </button>
        </div>
      </div>

      {/* Product Frame */}
      <div>
        {DEMO_SCENARIOS.map((scenario) => {
          const isSelected = scenario.id === scenarioId;
          return (
            <div
              key={scenario.id}
              ref={(node) => {
                panelRefs.current[scenario.id] = node;
              }}
              role="tabpanel"
              aria-labelledby={`${tabBaseId}-${scenario.id}`}
              hidden={isSelected ? undefined : "until-found"}
            >
              <div
                key={`${scenario.id}-${mode}`}
                className="ps-tab-panel-enter overflow-hidden rounded-xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04),0_8px_24px_-16px_rgba(17,17,17,0.08)]"
              >
                {/* Room Header Bar */}
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E5] bg-[#FAFAFA] px-4 sm:px-6 h-12">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Logo size="xs" markOnly className="shrink-0" />
                    <span className="h-4 w-px bg-[#E5E5E5] shrink-0" aria-hidden="true" />
                    <span className="text-[13px] font-semibold text-[#111111] truncate">
                      {scenario.trackHeader}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-[12px] font-medium tabular-nums">
                    <span className="hidden min-[420px]:inline-flex items-center gap-1.5 text-[#555555]">
                      <Clock size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                      <span>{scenario.timer}</span>
                    </span>
                    <span className="rounded-md border border-[#E5E5E5] bg-white px-2 py-0.5 font-semibold text-[#111111]">
                      Q1 / 3
                    </span>
                  </div>
                </div>

                {/* Room Body */}
                <div
                  className={
                    mode === "voice"
                      ? "grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E5]"
                      : "max-w-3xl mx-auto"
                  }
                >
                  {mode === "voice" && (
                    <div className="lg:col-span-4 flex flex-col justify-between bg-[#111111] p-6 text-white min-h-[240px]">
                      <div className="flex items-center justify-between gap-2 text-[12px] text-neutral-200">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span className="h-2 w-2 rounded-full bg-[#FF6B2C] ps-live-dot" aria-hidden="true" />
                          <span>AI Interviewer</span>
                        </span>
                        <span className="text-neutral-300">Listening</span>
                      </div>

                      <div className="my-8 flex flex-col items-center gap-4 text-center">
                        <div className="flex h-12 items-end justify-center gap-1.5" aria-hidden="true">
                          {STATIC_WAVE_BARS.map((height, index) => (
                            <span
                              key={index}
                              className={`w-1 rounded-full ps-wave-bar ${
                                index % 3 === 0 ? "bg-[#FF6B2C]" : "bg-neutral-600"
                              }`}
                              style={{
                                height: `${height}px`,
                                "--ps-wave-delay": `${(index % 5) * 180}ms`,
                              }}
                            />
                          ))}
                        </div>
                        <p className="text-[13px] text-neutral-300 max-w-[24ch] leading-relaxed">
                          Spoken prompt with real-time transcription.
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-neutral-800 pt-4 text-[12px] text-neutral-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Volume2 size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                          <span>Audio active</span>
                        </span>
                        <span>Preview</span>
                      </div>
                    </div>
                  )}

                  <div className={`${mode === "voice" ? "lg:col-span-8" : ""} divide-y divide-[#E5E5E5]`}>
                    {/* Question Block */}
                    <div className="p-6 sm:p-7 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-medium text-[#555555]">
                          <span className="text-[#C2410C] font-semibold">{scenario.topicTag}</span>
                          <span className="mx-1.5 text-[#D4D4D8]" aria-hidden="true">·</span>
                          <span>{scenario.difficulty}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#555555]">
                          <Volume2 size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                          <span>Audio prompt</span>
                        </span>
                      </div>

                      <p className="text-[17px] sm:text-[19px] font-semibold text-[#111111] leading-[1.45] tracking-[-0.015em]">
                        {scenario.question}
                      </p>

                      <p className="text-[13px] text-[#555555] leading-[1.55]">
                        <span className="font-semibold text-[#111111]">Focus:</span> {scenario.focusNote}
                      </p>
                    </div>

                    {/* Response Block */}
                    <div className="p-6 sm:p-7 bg-[#FAFAFA] space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111]">
                          {mode === "voice" ? (
                            <Mic size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                          ) : (
                            <MessageSquare size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                          )}
                          <span>
                            {mode === "voice" ? "Live transcript" : "Written response"}
                          </span>
                        </span>
                        <span className="text-[#6B6B6B]">Sample answer</span>
                      </div>

                      <p className="text-[14px] sm:text-[15px] text-[#111111] leading-[1.6]">
                        &ldquo;{scenario.transcript}&rdquo;
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#555555]">
                          <Check size={14} className="text-[#FF6B2C]" aria-hidden="true" />
                          <span>Rubric evaluation runs immediately on submit</span>
                        </span>

                        <TrackedLink
                          ctaId={`home_demo_try_${scenario.id}`}
                          ctaTopic={scenario.ctaTopic}
                          ctaRole={scenario.ctaRole}
                          to={`/interview?topic=${encodeURIComponent(scenario.ctaTopic)}&role=${encodeURIComponent(scenario.ctaRole)}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
                        >
                          <span>Try this topic</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </TrackedLink>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[13px] text-[#6B6B6B]">
        Preview of the PrepSpaces interview room. Try your first question free without signing in—in Voice mode or keyboard-only Text mode.
      </p>
    </section>
  );
}
