import React, { useEffect, useId, useRef, useState } from "react";
import { Mic, MessageSquare, Clock, Volume2, ArrowRight, Check } from "lucide-react";
import Logo from "../Logo";
import TrackedLink from "../TrackedLink";
import { SlidingIndicator } from "../ui/Motion";
import AIInterviewerAvatar from "../ai/AIInterviewerAvatar";
import { INTERVIEWER_STATE_LABELS } from "../../utils/interviewerMotion";

const DEMO_SCENARIOS = [
  {
    id: "system-design",
    label: "System Design",
    trackHeader: "System Design · Intermediate",
    topicTag: "Caching & Reliability",
    difficulty: "Medium",
    timerSeconds: 42,
    question:
      "When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?",
    followUpQuestion: "How would request coalescing work across several servers?",
    focusChips: ["Read vs. write", "TTL jitter", "Protect database"],
    steps: [
      {
        kind: "speaking",
        who: "AI Interviewer",
        text: "Hi! Take a moment, then walk me through your answer.",
      },
      {
        kind: "listening",
        who: "Sample answer",
        text: "I’d choose cache-aside for read-heavy services so only requested keys live in Redis. To avoid thundering herds, I’d combine jittered TTLs with per-key request coalescing.",
      },
      {
        kind: "thinking",
        who: "AI Interviewer",
        text: "Okay, let me note that down…",
      },
      {
        kind: "speaking",
        who: "Follow-up",
        isFollowUp: true,
        text: "Good. How would request coalescing work across several servers?",
      },
    ],
    transcript:
      "I’d choose cache-aside for read-heavy services so only requested keys live in Redis and cache misses don’t slow down writes. To avoid thundering herds when a hot key expires, I’d combine jittered TTLs with per-key request coalescing so only one worker recomputes the value.",
    focusNote:
      "Compare read vs. write trade-offs, TTL jitter, and protecting the database during traffic spikes.",
    ctaTopic: "system-design",
    ctaRole: "Backend Engineer",
  },
  {
    id: "coding",
    label: "Coding",
    trackHeader: "DSA & Coding · Intermediate",
    topicTag: "Trees & Graphs",
    difficulty: "Medium",
    timerSeconds: 36,
    question:
      "How would you detect a cycle in a directed graph, and what are the time and space trade-offs of your approach?",
    followUpQuestion: "How would your approach change if the graph were disconnected?",
    focusChips: ["3-state DFS", "O(V + E) time", "Stack space"],
    steps: [
      {
        kind: "speaking",
        who: "AI Interviewer",
        text: "Talk through your algorithm and complexity before optimizing.",
      },
      {
        kind: "listening",
        who: "Sample answer",
        text: "I’d run DFS with three states — unvisited, visiting on the recursion stack, and visited. Reaching a visiting node detects a cycle in O(V + E) time and O(V) space.",
      },
      {
        kind: "thinking",
        who: "AI Interviewer",
        text: "Okay, let me note that down…",
      },
      {
        kind: "speaking",
        who: "Follow-up",
        isFollowUp: true,
        text: "How would your approach change if the graph were disconnected?",
      },
    ],
    transcript:
      "I’d run DFS with three states — unvisited, currently on the recursion stack, and fully processed. If we reach a node already on the stack, there is a cycle. That runs in O(V + E) time and O(V) space for the state array and call stack.",
    focusNote:
      "Walk through state tracking (unvisited, visiting, visited) or Kahn’s topological sort, plus complexity.",
    ctaTopic: "data-structures-algorithms",
    ctaRole: "Software Engineer",
  },
  {
    id: "behavioral",
    label: "Behavioral",
    trackHeader: "Behavioral · STAR Format",
    topicTag: "Ownership & Conflict",
    difficulty: "Standard",
    timerSeconds: 51,
    question:
      "Tell me about a time you disagreed with a teammate’s technical approach. How did you reach a decision?",
    followUpQuestion: "What would you handle differently if you revisited that decision today?",
    focusChips: ["Situation & task", "Clear trade-offs", "Measurable result"],
    steps: [
      {
        kind: "speaking",
        who: "AI Interviewer",
        text: "Frame it using Situation, Task, Action, and Result.",
      },
      {
        kind: "listening",
        who: "Sample answer",
        text: "A teammate wanted to split billing into a microservice during a checkout refactor. I shared latency benchmarks and kept it modular for that release, cutting p95 latency by 18%.",
      },
      {
        kind: "thinking",
        who: "AI Interviewer",
        text: "Okay, let me note that down…",
      },
      {
        kind: "speaking",
        who: "Follow-up",
        isFollowUp: true,
        text: "What would you handle differently if you revisited that decision today?",
      },
    ],
    transcript:
      "During a checkout refactor, a teammate wanted to split billing into a separate microservice immediately. I shared latency benchmarks and proposed keeping it modular inside our main service for that release with a clear interface boundary. We shipped two weeks early and cut p95 latency by 18%.",
    focusNote:
      "Structure your answer with Situation, Task, Action, and measurable Result — keep it calm and specific.",
    ctaTopic: "behavioral-interview",
    ctaRole: "Software Engineer",
  },
];

function formatDemoTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

function getInitialReducedMotion() {
  if (typeof window === "undefined") return false;
  if (document.documentElement?.hasAttribute?.("data-reduce-motion")) return true;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;
}

/**
 * Interactive preview of the actual PrepSpaces Interview Room.
 * Uses crisp hairline borders, flat neutral surfaces, and #FF6B2C brand accents.
 */
export default function InterviewProductDemo() {
  const [mode, setMode] = useState("voice");
  const [scenarioId, setScenarioId] = useState("system-design");
  const [isPaused, setIsPaused] = useState(() => getInitialReducedMotion());
  const [reducedMotion, setReducedMotion] = useState(() => getInitialReducedMotion());
  const [stepIdx, setStepIdx] = useState(() => (getInitialReducedMotion() ? 1 : 0));
  const [stepElapsed, setStepElapsed] = useState(() => (getInitialReducedMotion() ? 99 : 0));
  const [totalElapsed, setTotalElapsed] = useState(0);

  const tabBaseId = useId();
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const panelRefs = useRef({});
  const avatarRef = useRef(null);
  const stepIdxRef = useRef(stepIdx);
  const stepElapsedRef = useRef(stepElapsed);
  const totalElapsedRef = useRef(totalElapsed);
  const scenarioIdRef = useRef(scenarioId);

  stepIdxRef.current = stepIdx;
  stepElapsedRef.current = stepElapsed;
  totalElapsedRef.current = totalElapsed;
  scenarioIdRef.current = scenarioId;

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

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      const next = getInitialReducedMotion();
      setReducedMotion(next);
      if (next) {
        setIsPaused(true);
        setStepIdx(1);
        setStepElapsed(99);
      }
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  // Drive the demo playback timeline (Speaking -> Listening -> Thinking -> Follow-up)
  useEffect(() => {
    if (mode !== "voice" || isPaused || reducedMotion) {
      avatarRef.current?.setLevel(0);
      return undefined;
    }

    let rafId = null;
    let lastNow = null;

    const tick = (now) => {
      if (lastNow !== null) {
        const dt = Math.min((now - lastNow) / 1000, 0.05);
        const activeScenario =
          DEMO_SCENARIOS.find((s) => s.id === scenarioIdRef.current) || DEMO_SCENARIOS[0];
        let nextStep = stepIdxRef.current;
        let nextStepTime = stepElapsedRef.current + dt;
        const nextTotalTime = totalElapsedRef.current + dt;

        const currentStep = activeScenario.steps[nextStep];
        const wordCount = currentStep.text.split(" ").length;
        const typingDone = nextStepTime < wordCount / 3.5;

        // Advance step after speech finishes + comfortable reading pause
        if (nextStepTime > wordCount / 3.5 + 1.8) {
          nextStep = (nextStep + 1) % activeScenario.steps.length;
          nextStepTime = 0;
          setStepIdx(nextStep);
        }

        stepIdxRef.current = nextStep;
        stepElapsedRef.current = nextStepTime;
        totalElapsedRef.current = nextTotalTime;

        setStepElapsed(nextStepTime);
        setTotalElapsed(nextTotalTime);

        // Drive the avatar level strictly from the preview stage (silent preview — no real audio element)
        const stage = activeScenario.steps[nextStep];
        const activeVoice = (stage.kind === "speaking" || stage.kind === "listening") && typingDone;
        if (activeVoice) {
          const envelope = Math.abs(
            Math.sin(nextTotalTime * 5) * 0.6 + Math.sin(nextTotalTime * 8.3) * 0.4
          );
          avatarRef.current?.setLevel(envelope);
        } else {
          avatarRef.current?.setLevel(0);
        }
      }
      lastNow = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [mode, isPaused, reducedMotion]);

  const handleReplay = () => {
    setStepIdx(0);
    setStepElapsed(0);
    setTotalElapsed(0);
    stepIdxRef.current = 0;
    stepElapsedRef.current = 0;
    totalElapsedRef.current = 0;
    setIsPaused(false);
    avatarRef.current?.resetTime();
  };

  const selectScenario = (id, { focusTab = false } = {}) => {
    setScenarioId(id);
    setStepIdx(reducedMotion ? 1 : 0);
    setStepElapsed(reducedMotion ? 99 : 0);
    setTotalElapsed(0);
    stepIdxRef.current = reducedMotion ? 1 : 0;
    stepElapsedRef.current = reducedMotion ? 99 : 0;
    totalElapsedRef.current = 0;
    avatarRef.current?.resetTime();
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
          const activeStep = isSelected ? scenario.steps[stepIdx] || scenario.steps[0] : scenario.steps[1];
          const words = activeStep.text.split(" ");
          const visibleWordCount =
            isSelected && mode === "voice" && !reducedMotion
              ? Math.floor(stepElapsed * 3.5)
              : words.length;
          const isTyping = isSelected && mode === "voice" && !reducedMotion && visibleWordCount < words.length;
          const displayTranscript =
            mode === "voice"
              ? words.slice(0, Math.max(0, visibleWordCount)).join(" ")
              : scenario.transcript;
          const showCaret = isTyping && !isPaused && totalElapsed % 1 < 0.6;
          // Per specification: in a mock preview, evaluation highlights only appear AFTER submission (stepIdx > 1)
          const showEvaluatedChips = mode === "voice" && isSelected && stepIdx > 1;
          const displayQuestion =
            mode === "voice" && activeStep.isFollowUp
              ? scenario.followUpQuestion
              : scenario.question;
          const displayDifficulty =
            mode === "voice" && activeStep.isFollowUp ? "Follow-up" : scenario.difficulty;
          const displayTimer =
            mode === "voice" && isSelected
              ? formatDemoTime(scenario.timerSeconds + Math.floor(totalElapsed))
              : formatDemoTime(scenario.timerSeconds);
          const interviewerState = mode === "voice" ? activeStep.kind : "idle";
          const statusLabel = INTERVIEWER_STATE_LABELS[interviewerState] || "Listening";
          const candidateSpeaking =
            mode === "voice" && isSelected && activeStep.kind === "listening" && isTyping;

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
                      <span>{displayTimer}</span>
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
                    <div className="lg:col-span-5 flex flex-col justify-between bg-[#111111] p-5 sm:p-6 text-white min-h-[300px]">
                      <div className="flex items-center justify-between gap-2 text-[12px] text-neutral-200">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span className="h-2 w-2 rounded-full bg-[#FF6B2C] ps-live-dot" aria-hidden="true" />
                          <span>AI Interviewer</span>
                        </span>
                        <span
                          data-testid="demo-interviewer-state"
                          className="rounded-full border border-[#333333] px-2.5 py-0.5 text-[11px] font-medium text-neutral-200 whitespace-nowrap"
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="my-2 flex items-center justify-center">
                        {isSelected ? (
                          <AIInterviewerAvatar
                            ref={avatarRef}
                            state={interviewerState}
                            studentSpeaking={candidateSpeaking}
                            paused={isPaused}
                            showYouBadge
                          />
                        ) : (
                          <div className="w-full max-w-[340px] aspect-[240/236]" aria-hidden="true" />
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-neutral-800 pt-3.5 text-[12px] text-neutral-300">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Volume2 size={13} className="text-[#FF6B2C] shrink-0" aria-hidden="true" />
                          <span>Audio active</span>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={handleReplay}
                            className="inline-flex min-h-[30px] items-center justify-center rounded-md border border-[#444444] bg-transparent px-2.5 text-[12px] font-medium text-neutral-100 hover:border-neutral-300 hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Replay
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsPaused((prev) => !prev)}
                            className="inline-flex min-h-[30px] items-center justify-center rounded-md border border-[#444444] bg-transparent px-2.5 text-[12px] font-medium text-neutral-100 hover:border-neutral-300 hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {isPaused ? "Play" : "Pause"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className={`${mode === "voice" ? "lg:col-span-7" : ""} divide-y divide-[#E5E5E5]`}>
                    {/* Question Block */}
                    <div className="p-6 sm:p-7 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-medium text-[#555555]">
                          <span className="text-[#C2410C] font-semibold">{scenario.topicTag}</span>
                          <span className="mx-1.5 text-[#D4D4D8]" aria-hidden="true">·</span>
                          <span>{displayDifficulty}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#555555]">
                          <Volume2 size={13} className="text-[#FF6B2C]" aria-hidden="true" />
                          <span>Audio prompt</span>
                        </span>
                      </div>

                      <p className="text-[17px] sm:text-[19px] font-semibold text-[#111111] leading-[1.45] tracking-[-0.015em] min-h-[78px]">
                        {displayQuestion}
                      </p>

                      {mode === "voice" ? (
                        <div className="flex flex-wrap gap-1.5 pt-0.5" aria-label="Focus points">
                          {scenario.focusChips.map((chip) => (
                            <span
                              key={chip}
                              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors duration-300 ${
                                showEvaluatedChips
                                  ? "border-[#FF6B2C] bg-[#FFF1EA] text-[#9A3412]"
                                  : "border-[#E5E5E5] bg-white text-[#737373]"
                              }`}
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[13px] text-[#555555] leading-[1.55]">
                          <span className="font-semibold text-[#111111]">Focus:</span> {scenario.focusNote}
                        </p>
                      )}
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
                        <span className="text-[#6B6B6B]">
                          {mode === "voice" ? activeStep.who : "Sample answer"}
                        </span>
                      </div>

                      <p className="text-[14px] sm:text-[15px] text-[#111111] leading-[1.6] min-h-[84px]">
                        {mode === "voice" ? (
                          <>
                            <span>{displayTranscript}</span>
                            {isTyping && (
                              <span
                                className="inline-block ml-0.5 text-[#C2410C] font-bold"
                                style={{ opacity: showCaret ? 1 : 0 }}
                                aria-hidden="true"
                              >
                                ▍
                              </span>
                            )}
                          </>
                        ) : (
                          <>&ldquo;{displayTranscript}&rdquo;</>
                        )}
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
