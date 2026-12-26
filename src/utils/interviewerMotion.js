/**
 * Plain-JS SVG motion controller for the PrepSpaces AI Interviewer.
 * Implements the exact state-based motion from prepspaces_interview_room_v2.html
 * with real Web Audio volume analysis, strict cleanup, and prefers-reduced-motion support.
 *
 * States: 'speaking' | 'listening' | 'thinking' | 'idle'
 */

const BAR_HEIGHTS = [6, 10, 18, 12, 28, 13, 20, 11, 19, 15, 16, 12, 8];
const DEFAULT_COLORS = {
  accent: "#ff6b2c",
  barMuted: "#555",
  meIdleStroke: "#444",
};

// WeakMap prevents duplicate createMediaElementSource() errors on the same <audio> element
const MEDIA_SOURCE_CACHE = new WeakMap();

export const INTERVIEWER_STATE_LABELS = {
  speaking: "Speaking",
  listening: "Listening",
  thinking: "Taking notes",
  idle: "Ready",
};

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  if (document.documentElement?.hasAttribute?.("data-reduce-motion")) return true;
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createInterviewerMotion(svgRoot, options = {}) {
  if (!svgRoot) {
    return {
      setState() {},
      setLevel() {},
      setSpeaking() {},
      setSpeechFallback() {},
      setPaused() {},
      resetTime() {},
      connectAudio() {
        return () => {};
      },
      destroy() {},
    };
  }

  const parts = {
    body: svgRoot.querySelector('[data-part="body"]'),
    head: svgRoot.querySelector('[data-part="head"]'),
    brows: svgRoot.querySelector('[data-part="brows"]'),
    smile: svgRoot.querySelector('[data-part="smile"]'),
    talk: svgRoot.querySelector('[data-part="talk"]'),
    hand: svgRoot.querySelector('[data-part="hand"]'),
    h1: svgRoot.querySelector('[data-part="h1"]'),
    h2: svgRoot.querySelector('[data-part="h2"]'),
    bub: svgRoot.querySelector('[data-part="bub"]'),
    bt: svgRoot.querySelector('[data-part="bt"]'),
    me: svgRoot.querySelector('[data-part="me"]'),
    bars: svgRoot.querySelector('[data-part="bars"]'),
  };
  const eyes = Array.from(svgRoot.querySelectorAll('[data-part="eye"]'));
  const iris = Array.from(svgRoot.querySelectorAll('[data-part="iris"]'));

  // Build the 13 sound bars using the exact coordinates from prepspaces_interview_room_v2.html
  const bars = [];
  if (parts.bars) {
    parts.bars.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";
    BAR_HEIGHTS.forEach((_, i) => {
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", String(70 + i * 8));
      rect.setAttribute("width", "4");
      rect.setAttribute("rx", "2");
      rect.setAttribute("fill", i % 3 ? DEFAULT_COLORS.barMuted : DEFAULT_COLORS.accent);
      rect.setAttribute("height", "3");
      rect.setAttribute("y", "231");
      parts.bars.appendChild(rect);
      bars.push(rect);
    });
  }

  let state = options.initialState || "listening";
  let targetLevel = 0;
  let smoothedLevel = 0;
  let explicitStudentSpeaking = null;
  let speechFallbackActive = false;
  let paused = Boolean(options.paused);
  let destroyed = false;
  let reducedMotion = prefersReducedMotion();

  let t = 0;
  let studentSpeakElapsed = 0;
  let lastFrameNow = null;
  let rafId = null;

  // Audio analyser state
  let activeAudioCleanup = null;
  let analyserReadFn = null;

  // Listen to prefers-reduced-motion changes
  let mq = null;
  const onMqChange = () => {
    reducedMotion = prefersReducedMotion();
    paintFrame();
    if (reducedMotion) {
      stopLoop();
    } else if (!paused && !destroyed) {
      startLoop();
    }
  };
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onMqChange);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(onMqChange);
    }
  }

  function setAttr(el, key, value) {
    if (el) el.setAttribute(key, String(value));
  }

  function paintStillPose() {
    const isSpeaking = state === "speaking";
    const isListening = state === "listening";
    const isThinking = state === "thinking";
    const studentSpeaking =
      isListening &&
      (explicitStudentSpeaking !== null ? explicitStudentSpeaking : smoothedLevel > 0.08);

    setAttr(parts.body, "transform", "translate(0 0)");
    setAttr(parts.talk, "display", isSpeaking ? "inline" : "none");
    setAttr(parts.smile, "display", isSpeaking ? "none" : "inline");
    setAttr(parts.talk, "ry", isSpeaking ? "4.5" : "1.5");
    setAttr(parts.talk, "rx", isSpeaking ? "8" : "7");
    setAttr(parts.brows, "transform", isSpeaking ? "translate(0 -1.5)" : "translate(0 0)");

    let y = 0;
    let r = 0;
    if (isListening) r = -2;
    if (isThinking) {
      y = 6;
      r = 4;
    }
    setAttr(parts.head, "transform", `translate(0 ${y}) rotate(${r} 120 130)`);

    eyes.forEach((e) => e.setAttribute("ry", "4"));
    iris.forEach((e, i) => {
      e.setAttribute("cx", String((i ? 135 : 105) + (isThinking ? 2 : 0)));
      e.setAttribute("cy", String(isThinking ? 83 : 81));
      e.style.opacity = "1";
    });

    setAttr(parts.h1, "opacity", isSpeaking ? "0.55" : studentSpeaking ? "0.45" : "0.12");
    setAttr(parts.h2, "opacity", isSpeaking ? "0.2" : studentSpeaking ? "0.18" : "0");
    setAttr(parts.hand, "transform", isThinking ? "translate(4 0)" : "");
    if (parts.bt) parts.bt.textContent = isThinking ? "•••" : "Mm-hm";
    setAttr(parts.bub, "opacity", isThinking ? "1" : "0");
    setAttr(parts.me, "stroke", studentSpeaking ? DEFAULT_COLORS.accent : DEFAULT_COLORS.meIdleStroke);

    BAR_HEIGHTS.forEach((h, i) => {
      const hh = isSpeaking ? Math.max(4, h * 0.55) : studentSpeaking ? Math.max(4, h * 0.45) : 3;
      if (bars[i]) {
        bars[i].setAttribute("height", String(hh));
        bars[i].setAttribute("y", String(234 - hh));
      }
    });
  }

  function paintFrame() {
    if (destroyed) return;
    if (reducedMotion) {
      paintStillPose();
      return;
    }

    const isSpeaking = state === "speaking";
    const isListening = state === "listening";
    const isThinking = state === "thinking";

    // Resolve volume: real connected analyser > explicit setLevel > speechSynthesis fallback
    let liveLevel = targetLevel;
    if (!isThinking && analyserReadFn) {
      const sampled = analyserReadFn();
      if (sampled > liveLevel || targetLevel === 0) {
        liveLevel = sampled;
      }
    }

    // Separate deterministic fallback strictly for browser speechSynthesis (no Web Audio volume)
    const usingFallback = isSpeaking && speechFallbackActive && !analyserReadFn && targetLevel === 0;
    if (usingFallback) {
      liveLevel = Math.abs(Math.sin(t * 5.2) * 0.6 + Math.sin(t * 8.4) * 0.4);
    }
    if (isThinking || state === "idle") {
      liveLevel = 0;
    }

    // Smooth response so mouth, eyebrows, rings, and bars glide naturally
    const attack = liveLevel > smoothedLevel ? 0.42 : 0.2;
    smoothedLevel += (clamp01(liveLevel) - smoothedLevel) * attack;
    if (smoothedLevel < 0.005) smoothedLevel = 0;

    const studentSpeaking =
      isListening &&
      (explicitStudentSpeaking !== null ? explicitStudentSpeaking : smoothedLevel > 0.075);

    const nod = isListening && t % 2.8 < 0.9;
    const isBlinking = t % 3.6 < 0.13;

    // Breathing: 0.8 units, ~3.7s cycle (sin(t * 1.7))
    const br = Math.sin(t * 1.7);
    setAttr(parts.body, "transform", `translate(0 ${(br * 0.8).toFixed(3)})`);

    // Head kinematics
    let y = br;
    let r = 0;
    if (isSpeaking) {
      r = Math.sin(t * 2) * 2.5;
    } else if (isListening) {
      r = -2;
      if (nod) {
        y += Math.sin(((t % 2.8) / 0.9) * Math.PI * 2) ** 2 * 5;
      }
    } else if (isThinking) {
      y += 6;
      r = 4;
    }
    setAttr(parts.head, "transform", `translate(0 ${y.toFixed(3)}) rotate(${r.toFixed(3)} 120 130)`);

    // Mouth driven directly by audio volume while speaking
    setAttr(parts.talk, "display", isSpeaking ? "inline" : "none");
    setAttr(parts.smile, "display", isSpeaking ? "none" : "inline");
    setAttr(parts.talk, "ry", (1.5 + smoothedLevel * 6).toFixed(3));
    setAttr(parts.talk, "rx", (7 + smoothedLevel * 2).toFixed(3));

    // Eyebrows rise up to 3 units with voice intensity while speaking
    setAttr(parts.brows, "transform", `translate(0 ${(isSpeaking ? -smoothedLevel * 3 : 0).toFixed(3)})`);

    // Eyes blink every 3.6s for 0.13s; look down & slightly right while taking notes
    eyes.forEach((e) => e.setAttribute("ry", isBlinking ? "0.5" : "4"));
    const ix = isThinking ? 2 : Math.sin(t * 0.9) > 0.85 ? 1.5 : 0;
    const iy = isThinking ? 83 : 81;
    iris.forEach((e, i) => {
      e.setAttribute("cx", String((i ? 135 : 105) + ix));
      e.setAttribute("cy", String(iy));
      e.style.opacity = isBlinking ? "0" : "1";
    });

    // Orange circular rings respond to actual audio volume
    const ringActive = isSpeaking || studentSpeaking || (isListening && smoothedLevel > 0.02);
    setAttr(parts.h1, "opacity", (ringActive ? 0.25 + smoothedLevel * 0.6 : 0.12).toFixed(3));
    setAttr(parts.h2, "opacity", (ringActive ? smoothedLevel * 0.35 : 0).toFixed(3));

    // Hand/pen takes notes in thinking state
    setAttr(
      parts.hand,
      "transform",
      isThinking
        ? `translate(${(Math.sin(t * 9) * 5 + 5).toFixed(3)} ${(Math.sin(t * 17) * 1.5).toFixed(3)})`
        : ""
    );

    // Bubble: thinking dots or "Mm-hm" during nod after 2s of student speaking
    if (parts.bt) {
      parts.bt.textContent = isThinking ? "•".repeat(1 + (Math.floor(t * 3) % 3)) : "Mm-hm";
    }
    const showMmHm = isListening && nod && studentSpeaking && studentSpeakElapsed > 2;
    setAttr(parts.bub, "opacity", isThinking || showMmHm ? "1" : "0");

    // "You" mini-badge border turns orange when student speaks
    setAttr(
      parts.me,
      "stroke",
      studentSpeaking ? DEFAULT_COLORS.accent : DEFAULT_COLORS.meIdleStroke
    );

    // Sound bars driven by actual audio volume (flat 3px when silent / thinking)
    const barsActive = !isThinking && smoothedLevel > 0.015;
    BAR_HEIGHTS.forEach((h, i) => {
      if (!bars[i]) return;
      let hh = 3;
      if (barsActive) {
        const waveShape = 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + i * 1.7));
        const scaled = h * (0.25 + 0.75 * smoothedLevel * 1.25) * waveShape;
        hh = Math.max(3, Math.min(h, scaled));
      }
      bars[i].setAttribute("height", hh.toFixed(2));
      bars[i].setAttribute("y", (234 - hh).toFixed(2));
    });
  }

  function tick(now) {
    if (destroyed) return;
    if (lastFrameNow !== null && !paused) {
      const dt = Math.min((now - lastFrameNow) / 1000, 0.05);
      t += dt;

      const isListening = state === "listening";
      const speakingNow =
        isListening &&
        (explicitStudentSpeaking !== null ? explicitStudentSpeaking : smoothedLevel > 0.075);
      if (speakingNow) {
        studentSpeakElapsed += dt;
      } else if (!isListening) {
        studentSpeakElapsed = 0;
      }
    }
    lastFrameNow = now;
    paintFrame();
    if (!paused && !reducedMotion && !destroyed) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (destroyed || reducedMotion || paused || rafId !== null) return;
    lastFrameNow = null;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameNow = null;
  }

  function connectAudio(source) {
    if (activeAudioCleanup) {
      activeAudioCleanup();
      activeAudioCleanup = null;
    }
    if (!source || typeof window === "undefined") {
      return () => {};
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return () => {};
    }

    const isMediaStream =
      typeof MediaStream !== "undefined" && source instanceof MediaStream;
    const isMediaElement =
      typeof HTMLMediaElement !== "undefined" && source instanceof HTMLMediaElement;

    if (!isMediaStream && !isMediaElement) {
      return () => {};
    }

    let ctx = null;
    let analyser = null;
    let mediaNode = null;
    let ownsContext = false;
    let cleaned = false;

    try {
      if (isMediaElement) {
        // Reuse cached AudioContext + MediaElementSourceNode to avoid InvalidStateError
        // and guarantee sound continues playing through ctx.destination
        const cached = MEDIA_SOURCE_CACHE.get(source);
        if (cached && cached.ctx && cached.ctx.state !== "closed") {
          ctx = cached.ctx;
          mediaNode = cached.node;
          analyser = cached.analyser;
        } else {
          ctx = new AudioCtx();
          mediaNode = ctx.createMediaElementSource(source);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.25;
          mediaNode.connect(analyser);
          analyser.connect(ctx.destination);
          MEDIA_SOURCE_CACHE.set(source, { ctx, node: mediaNode, analyser });
        }
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
      } else {
        // Microphone MediaStream: analyse only (never connect to destination -> no feedback!)
        const audioTracks = source.getAudioTracks();
        if (!audioTracks.length) return () => {};
        ctx = new AudioCtx();
        ownsContext = true;
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.25;
        mediaNode = ctx.createMediaStreamSource(new MediaStream([audioTracks[0]]));
        mediaNode.connect(analyser);
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
      }

      const buf = new Uint8Array(analyser.fftSize);
      analyserReadFn = () => {
        if (cleaned || !analyser) return 0;
        if (isMediaElement && (source.paused || source.ended)) return 0;
        analyser.getByteTimeDomainData(buf);
        let sumSq = 0;
        for (let i = 0; i < buf.length; i += 1) {
          const norm = (buf[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / buf.length);
        return clamp01(rms * (isMediaStream ? 5.2 : 3.6));
      };
    } catch (err) {
      console.warn("[AIInterviewerMotion] Could not attach audio analyser:", err);
      return () => {};
    }

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      analyserReadFn = null;
      if (isMediaStream) {
        try {
          mediaNode?.disconnect();
        } catch {}
        if (ownsContext && ctx && ctx.state !== "closed") {
          ctx.close().catch(() => {});
        }
      }
      if (activeAudioCleanup === cleanup) {
        activeAudioCleanup = null;
      }
    };

    activeAudioCleanup = cleanup;
    return cleanup;
  }

  // Initial paint + start loop unless reduced motion or paused
  paintFrame();
  if (!paused && !reducedMotion) {
    startLoop();
  }

  return {
    setState(nextState) {
      if (destroyed) return;
      const valid =
        nextState === "speaking" || nextState === "listening" || nextState === "thinking"
          ? nextState
          : "idle";
      if (valid !== state) {
        state = valid;
        if (state !== "listening") {
          studentSpeakElapsed = 0;
        }
        if (state === "thinking" || state === "idle") {
          targetLevel = 0;
        }
        paintFrame();
      }
    },
    setLevel(level) {
      if (destroyed) return;
      targetLevel = clamp01(level);
    },
    setSpeaking(isSpeakingNow) {
      if (destroyed) return;
      explicitStudentSpeaking =
        typeof isSpeakingNow === "boolean" ? isSpeakingNow : null;
      if (!explicitStudentSpeaking) {
        studentSpeakElapsed = 0;
      }
    },
    setSpeechFallback(active) {
      if (destroyed) return;
      speechFallbackActive = Boolean(active);
    },
    setPaused(nextPaused) {
      if (destroyed) return;
      paused = Boolean(nextPaused);
      if (paused) {
        stopLoop();
        paintFrame();
      } else if (!reducedMotion) {
        startLoop();
      }
    },
    resetTime() {
      t = 0;
      studentSpeakElapsed = 0;
      smoothedLevel = 0;
      paintFrame();
    },
    connectAudio,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      if (activeAudioCleanup) {
        activeAudioCleanup();
        activeAudioCleanup = null;
      }
      analyserReadFn = null;
      if (mq) {
        if (typeof mq.removeEventListener === "function") {
          mq.removeEventListener("change", onMqChange);
        } else if (typeof mq.removeListener === "function") {
          mq.removeListener(onMqChange);
        }
      }
    },
  };
}
