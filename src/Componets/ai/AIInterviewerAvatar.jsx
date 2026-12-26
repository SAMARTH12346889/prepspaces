import React, { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import { createInterviewerMotion } from "../../utils/interviewerMotion";

/**
 * Shared animated PrepSpaces AI Interviewer SVG component.
 * Exact 240×236 coordinate system & artwork from prepspaces_interview_room_v2.html.
 *
 * Exposes the motion controller via ref (setState, setLevel, connectAudio, destroy, etc.)
 * and automatically cleans up all rAF loops and audio connections on unmount.
 */
const AIInterviewerAvatar = forwardRef(function AIInterviewerAvatar(
  {
    state = "listening",
    level,
    audioSource = null,
    speechFallback = false,
    studentSpeaking,
    paused = false,
    showYouBadge = true,
    className = "",
    style,
  },
  forwardedRef
) {
  const svgRef = useRef(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const ctrl = createInterviewerMotion(svg, {
      initialState: state,
      paused,
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
    // Intentionally initialize once per mount; reactive props sync via effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(
    forwardedRef,
    () => ({
      setState: (s) => controllerRef.current?.setState(s),
      setLevel: (v) => controllerRef.current?.setLevel(v),
      setSpeaking: (b) => controllerRef.current?.setSpeaking(b),
      setSpeechFallback: (b) => controllerRef.current?.setSpeechFallback(b),
      setPaused: (b) => controllerRef.current?.setPaused(b),
      resetTime: () => controllerRef.current?.resetTime(),
      connectAudio: (src) => controllerRef.current?.connectAudio(src) || (() => {}),
      destroy: () => controllerRef.current?.destroy(),
    }),
    []
  );

  useEffect(() => {
    controllerRef.current?.setState(state);
  }, [state]);

  useEffect(() => {
    if (typeof level === "number") {
      controllerRef.current?.setLevel(level);
    }
  }, [level]);

  useEffect(() => {
    controllerRef.current?.setSpeechFallback(speechFallback);
  }, [speechFallback]);

  useEffect(() => {
    if (typeof studentSpeaking === "boolean") {
      controllerRef.current?.setSpeaking(studentSpeaking);
    } else {
      controllerRef.current?.setSpeaking(null);
    }
  }, [studentSpeaking]);

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (!audioSource || !controllerRef.current) return undefined;
    const cleanup = controllerRef.current.connectAudio(audioSource);
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, [audioSource]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 236"
      width="100%"
      className={`block mx-auto select-none ${className}`}
      style={{ maxWidth: "340px", ...style }}
      role="img"
      aria-label={
        showYouBadge
          ? "Illustrated AI interviewer at a desk and a small view of you"
          : "Illustrated AI interviewer at a desk"
      }
    >
      <circle cx="120" cy="108" r="88" fill="#1d1d1f" />
      <circle
        data-part="h1"
        cx="120"
        cy="108"
        r="94"
        fill="none"
        stroke="#ff6b2c"
        strokeWidth="2"
        opacity="0.12"
      />
      <circle
        data-part="h2"
        cx="120"
        cy="108"
        r="104"
        fill="none"
        stroke="#ff6b2c"
        opacity="0"
      />
      <g data-part="body">
        <path d="M36 204C40 158 76 138 120 138S200 158 204 204Z" fill="#34373d" />
        <path d="M99 141L120 188L141 141Z" fill="#f5f5f5" />
        <path
          d="M99 141L120 188L101 177L88 148ZM141 141L120 188L139 177L152 148Z"
          fill="#474b54"
        />
        <path
          d="M106 148L120 184L134 148"
          fill="none"
          stroke="#ff6b2c"
          strokeWidth="2"
        />
        <rect x="111" y="182" width="18" height="15" rx="2" fill="#ff6b2c" />
        <text x="120" y="193" fontSize="10" fill="#111" textAnchor="middle" fontWeight="700">
          P
        </text>
        <path d="M108 118h24v27q-12 9-24 0Z" fill="#bd8762" />
      </g>
      <g data-part="head">
        <g fill="#c9936c">
          <ellipse cx="83" cy="86" rx="7" ry="10" />
          <ellipse cx="157" cy="86" rx="7" ry="10" />
        </g>
        <path
          d="M83 78C83 48 99 38 120 38S157 48 157 78C157 110 139 132 120 132S83 110 83 78Z"
          fill="#dba57e"
        />
        <path
          d="M81 86C70 40 98 24 128 28C158 30 170 52 159 88C155 72 154 62 146 54C128 66 102 64 93 58C87 66 85 74 81 86Z"
          fill="#35302e"
        />
        <path
          d="M100 40q18-10 42 0"
          fill="none"
          stroke="#5a524e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          data-part="brows"
          d="M95 68q10-6 20-1M125 67q10-5 20 1"
          fill="none"
          stroke="#35302e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g fill="#fff">
          <ellipse data-part="eye" cx="105" cy="81" rx="6" ry="4" />
          <ellipse data-part="eye" cx="135" cy="81" rx="6" ry="4" />
        </g>
        <g fill="#2a1a12">
          <circle data-part="iris" cx="105" cy="81" r="2.8" />
          <circle data-part="iris" cx="135" cy="81" r="2.8" />
        </g>
        <g fill="none" stroke="#ff6b2c" strokeWidth="2">
          <rect x="92" y="71" width="26" height="20" rx="8" />
          <rect x="122" y="71" width="26" height="20" rx="8" />
          <path d="M118 78h4M92 78l-8 2M148 78l8 2" />
        </g>
        <path d="M120 84q-5 16 3 17" fill="none" stroke="#b07a56" strokeWidth="2" />
        <g fill="#e08a6a" opacity=".35">
          <ellipse cx="97" cy="101" rx="8" ry="4" />
          <ellipse cx="143" cy="101" rx="8" ry="4" />
        </g>
        <path
          data-part="smile"
          d="M107 110q13 10 26 0"
          fill="none"
          stroke="#8a4434"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          data-part="talk"
          cx="120"
          cy="113"
          rx="9"
          ry="4"
          fill="#5a241c"
          display="none"
        />
      </g>
      <rect y="200" width="240" height="8" rx="4" fill="#38383b" />
      <path d="M152 192h42l7 8h-45Z" fill="#f5f5f5" />
      <ellipse cx="66" cy="196" rx="13" ry="7" fill="#dba57e" />
      <g data-part="hand">
        <path d="M172 193l13-21" stroke="#ff6b2c" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="170" cy="194" rx="11" ry="7" fill="#dba57e" />
      </g>
      <g data-part="bub" opacity="0">
        <rect x="2" y="12" width="56" height="26" rx="13" fill="#fff" />
        <text data-part="bt" x="30" y="29" fontSize="11" fill="#111" textAnchor="middle" />
      </g>
      {showYouBadge && (
        <g transform="translate(180,2)">
          <rect
            data-part="me"
            width="58"
            height="48"
            rx="8"
            fill="#262626"
            stroke="#444"
            strokeWidth="2"
          />
          <circle cx="29" cy="17" r="8" fill="#a3a3a3" />
          <path d="M15 36c2-14 26-14 28 0Z" fill="#a3a3a3" />
          <text x="29" y="45" fill="#fff" fontSize="9" textAnchor="middle">
            You
          </text>
        </g>
      )}
      <g data-part="bars" />
    </svg>
  );
});

export default AIInterviewerAvatar;
