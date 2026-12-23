import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation, useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InterviewReportShell from "../Componets/report/InterviewReportShell";
import Q1FeedbackPreviewCard from "../Componets/report/Q1FeedbackPreviewCard";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Sparkles,
  Clock,
  ChevronRight,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Award,
  BarChart3,
  BookOpen,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Volume2,
  Pause,
  Play,
  LogOut,
  ShieldCheck,
  User,
  Lock,
  MessageSquarePlus,
} from "lucide-react";
import {
  extractQuestionSpeechText,
  normalizeSpeechCacheKey,
  requestQuestionTtsAudio,
} from "../utils/questionTts";
import { useSafeBack } from "../utils/navigation";
import { SHOW_INTERVIEWS } from "../config/features";
import InterviewComingSoon from "./InterviewComingSoon";
import Logo from "../Componets/Logo";
import {
  allocateInterviewQuestions,
  evaluateAnswerWithRubric,
  isQuestionEcho,
} from "../services/questionBankService";
import {
  PREPSPACES_COURSES,
  INTERVIEW_SUBTYPES,
  ALL_INTERVIEW_CATEGORIES,
  COMPANY_PROFILES,
  EXPERIENCE_LEVELS,
  DIFFICULTY_LEVELS,
  QUESTION_TIME_LIMIT_SECONDS,
  QUESTION_MIN_RESPONSE_SECONDS,
  getCourseById,
  getModuleById,
  getRolesForConfig,
  getRoundsForConfig,
  normalizeExperienceLevel,
  getExperienceBlueprint,
  toLegacyLevel,
} from "../config/courseInterviewConfig";
import { API_BASE_URL } from "../config/auth";
import { getStoredToken, buildAuthHeaders as buildTokenAuthHeaders } from "../services/authService";
import { getOrCreateGuestSessionId } from "../services/unlockingService";
import {
  getOrCreateGuestDeviceId,
  savePendingGuestInterview,
  getPendingGuestInterview,
  clearPendingGuestInterview,
  saveGuestSessionToken,
  getGuestSessionToken,
  clearGuestSessionToken,
} from "../services/interviewGuestService";
import { parseInterviewPrefillParams } from "../utils/interviewParams";
import { saveAuthReturnTarget } from "../utils/authRedirect";
import { trackEvent } from "../services/analyticsService";
import { PENDING_INTERVIEW_FEEDBACK_KEY, useFeedback } from "../context/FeedbackContext";
import FeedbackInvitationBanner from "../Componets/FeedbackInvitationBanner";
import ResumeJdPanel from "../Componets/ResumeJdPanel";
import {
  INTEGRITY_CONSENT_VERSION,
  getOrCreateClientInstanceId,
  acquireTabClientInstanceId,
  releaseTabInstanceLock,
  createIntegrityReporter,
} from "../services/integrityService";

const isLocalDevHost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
const API_URL = (import.meta.env.VITE_API_URL || (isLocalDevHost ? "" : API_BASE_URL)).replace(/\/+$/, "");

// Check SpeechRecognition browser support
const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

// Ephemeral in-memory store for current frontend session only (not persisted across page reloads)
const SESSION_REPORT_MEMORY_CACHE = new Map();
const SESSION_STUDIO_MEMORY_CACHE = new Map();

const FALLBACK_AI_QUESTION = {
  id: "M01-001",
  moduleId: "M01",
  moduleTitle: "AI Engineering Foundations & Python for AI",
  questionNumber: 1,
  questionType: "AI ENGINEERING FOUNDATIONS",
  topic: "AI Engineering Foundations & Python for AI",
  subtopic: "AI ML deep learning and generative AI distinctions",
  difficulty: "easy",
  type: "concept",
  question: "How do AI, machine learning, deep learning, and generative AI relate to one another?",
  questionText: "How do AI, machine learning, deep learning, and generative AI relate to one another?",
  context: "Expected focus areas: Position AI as broad field; Describe ML as data-driven learning; Explain DL layered representations; Describe GenAI as producing new content.",
  expectedPoints: [
    "Position AI as the broad field of intelligent systems",
    "Describe machine learning as data driven model learning",
    "Explain deep learning through layered neural representations",
    "Describe generative AI as producing new content"
  ],
  expected_points: [
    "Position AI as the broad field of intelligent systems",
    "Describe machine learning as data driven model learning",
    "Explain deep learning through layered neural representations",
    "Describe generative AI as producing new content"
  ],
  keywords: [
    ["posit", "broad", "field", "intellig", "system"],
    ["describ", "machin", "learn", "data", "driven"],
    ["explain", "deep", "learn", "through", "layer"],
    ["describ", "generat", "produc", "new", "content"]
  ],
  followUp: "How does this taxonomy affect model selection for production systems?",
  timeLimitSec: 45,
  active: true,
};

function buildInterviewReport(answers = [], trackName = "AI Engineering & Generative AI", courseId = "ai-engineering") {
  const toRating04 = (val, fallback04 = 0) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback04;
    if (n <= 4) return Math.max(0, Math.min(4, Math.round(n)));
    if (n <= 10) return Math.max(0, Math.min(4, Math.round((n / 10) * 4)));
    return Math.max(0, Math.min(4, Math.round((n / 100) * 4)));
  };

  const formattedQuestions = answers.map((a, idx) => {
    const qId = a.questionId || a.id || `q_${idx + 1}`;
    const qText = a.questionText || a.question || `Question ${idx + 1}`;
    const studentAns = (a.candidateTranscript || a.transcript || a.student_answer || "").trim() || "No answer provided.";
    const words = studentAns === "No answer provided." ? [] : studentAns.split(/\s+/).filter(Boolean);
    const echoDetected = Boolean(a.is_question_echo || a.isQuestionEcho || isQuestionEcho(studentAns, qText));

    let rating04 = 0;
    let score100 = 0;
    let evaluated = null;

    if (echoDetected || words.length < 3 || studentAns === "No answer provided.") {
      rating04 = 0;
      score100 = 0;
    } else if (a.rating_0_4 !== undefined && a.rating_0_4 !== null) {
      rating04 = toRating04(a.rating_0_4, 0);
      score100 = Number.isFinite(Number(a.score_100))
        ? Math.max(0, Math.min(100, Math.round(Number(a.score_100))))
        : Math.round((rating04 / 4) * 100);
    } else if (a.rating04 !== undefined && a.rating04 !== null) {
      rating04 = toRating04(a.rating04, 0);
      score100 = Math.round((rating04 / 4) * 100);
    } else if (a.score_100 !== undefined && a.score_100 !== null) {
      score100 = Math.max(0, Math.min(100, Math.round(Number(a.score_100))));
      rating04 = toRating04(score100, 0);
    } else {
      evaluated = evaluateAnswerWithRubric(a, studentAns, a.inputMode || "voice");
      rating04 = evaluated.rating_0_4 ?? 0;
      score100 = evaluated.score_100 ?? Math.round((rating04 / 4) * 100);
    }

    let expectedAnswer = a.reference_answer || a.expected_answer || a.expectedAnswer || "";
    if (!expectedAnswer) {
      if (a.context) {
        expectedAnswer = a.context.replace(/^Expected focus areas:\s*/i, "").trim();
      } else if (Array.isArray(a.expectedPoints) && a.expectedPoints.length > 0) {
        expectedAnswer = a.expectedPoints.join("; ");
      } else if (Array.isArray(a.expected_points) && a.expected_points.length > 0) {
        expectedAnswer = a.expected_points.join("; ");
      } else {
        expectedAnswer = "Demonstrate solid architectural reasoning, correct technical terminology, and practical trade-offs.";
      }
    }

    const answerStatus = echoDetected
      ? "question_echo"
      : (a.answerStatus || a.answer_status || (words.length < 3 ? "unanswered" : "evaluated"));

    return {
      questionId: qId,
      questionNumber: a.questionNumber || idx + 1,
      parentQuestionId: a.parentQuestionId || null,
      isFollowUp: Boolean(a.isFollowUp),
      topic: a.competency || a.topic || trackName,
      question: qText,
      questionText: qText,
      student_answer: studentAns,
      candidateTranscript: studentAns,
      expected_answer: expectedAnswer,
      reference_answer: expectedAnswer,
      why_reference_is_stronger: "Covers exact concepts, edge cases, and practical trade-offs directly.",
      rating_0_4: rating04,
      score_100: score100,
      rating_label: evaluated?.rating_label || ["No valid answer", "Very weak", "Partially correct", "Good", "Strong"][rating04],
      is_question_echo: echoDetected,
      answer_status: answerStatus,
      reasoning: echoDetected
        ? "The submitted response repeated or paraphrased the interview question without providing a substantive answer."
        : (a.feedback || evaluated?.feedback || "Evaluated locally while offline using the PrepSpaces question rubric."),
      evidence: !echoDetected && words.length >= 3 ? [studentAns.slice(0, 140)] : [],
      strengths: echoDetected ? [] : (a.strengths || evaluated?.strengths || []),
      missing_concepts: a.missedPoints || evaluated?.missedPoints || [],
      improvements: a.improvements || evaluated?.improvements || [],
      dimension_breakdown: [
        { key: "technical_accuracy", label: "Technical Accuracy", weight: 0.3, score04: rating04, score100 },
        { key: "problem_solving", label: "Problem-Solving & Reasoning", weight: 0.25, score04: rating04, score100 },
        { key: "completeness_depth", label: "Completeness & Depth", weight: 0.2, score04: rating04, score100 },
        { key: "practical_application", label: "Practical Application", weight: 0.15, score04: rating04, score100 },
        { key: "communication_clarity", label: "Communication Clarity", weight: 0.1, score04: rating04, score100 },
      ],
    };
  });

  const evaluated = formattedQuestions.filter((q) => q.answer_status === "evaluated" || q.answer_status === "question_echo");
  const totalScore100 = formattedQuestions.reduce((sum, q) => sum + (Number(q.score_100) || 0), 0);
  const overall100 = formattedQuestions.length > 0 ? Math.round(totalScore100 / formattedQuestions.length) : 0;
  const overallRating04 = Number(((overall100 / 100) * 4).toFixed(2));

  return {
    interview_id: `local_${Date.now().toString(36)}`,
    overall_score: overall100,
    overall_rating_0_4: overallRating04,
    grade: overall100 >= 85 ? "A" : overall100 >= 70 ? "B" : overall100 >= 50 ? "C" : "F",
    module_name: trackName,
    course_title: trackName,
    course_id: courseId,
    interview_category: "technical",
    rubric_version: "2026.1",
    interview_date: new Date().toISOString(),
    duration_seconds: 180,
    evaluated_questions_count: evaluated.length,
    unanswered_questions_count: formattedQuestions.filter((q) => q.answer_status === "unanswered").length,
    technical_failure_count: 0,
    total_questions_count: formattedQuestions.length,
    performance_summary: `You completed ${formattedQuestions.length} interview questions with an overall rubric score of ${overall100}/100 (${evaluated.length} evaluated). Review per-question explanations below.`,
    skill_scores: formattedQuestions[0]?.dimension_breakdown || [],
    strengths: evaluated.filter((q) => q.score_100 >= 70).slice(0, 3).map((q) => `Q${q.questionNumber}: ${q.topic}`),
    improvement_areas: formattedQuestions.filter((q) => q.score_100 < 70).slice(0, 3).map((q) => `Q${q.questionNumber}: ${q.topic}`),
    questions: formattedQuestions,
    answer_evaluations: formattedQuestions,
    questionBreakdown: formattedQuestions,
    concept_analysis: {
      strong_concepts: evaluated.filter((q) => q.score_100 >= 75).map((q) => ({ concept: q.topic, evidence: q.evidence[0], question_numbers: [q.questionNumber], competencies: [] })),
      partially_understood_concepts: evaluated.filter((q) => q.score_100 >= 45 && q.score_100 < 75).map((q) => ({ concept: q.topic, evidence: q.evidence[0], question_numbers: [q.questionNumber], competencies: [] })),
      knowledge_gaps: formattedQuestions.filter((q) => q.score_100 < 45).map((q) => ({ concept: q.topic, missing_detail: "Requires deeper coverage.", question_numbers: [q.questionNumber], competencies: [] })),
    },
    improvement_plan: {
      course_id: courseId,
      course_title: trackName,
      course_route: "/learning",
      priority_topics: [],
      recommended_modules: [],
      targeted_exercises: [],
      next_interview_practice: [
        {
          title: `Retake ${trackName}`,
          description: "Start a fresh mock session to apply improvements.",
          route: `/interview?courseId=${encodeURIComponent(courseId)}&moduleId=all`,
        },
      ],
    },
    report_status: "ready",
  };
}

const DEFAULT_SESSION_QUESTIONS = 3; // Default 3-question sprint (3 min) with "Keep going" option
const DEFAULT_SESSION_DURATION_SECONDS = 180;
const QUESTION_WINDOW_SECONDS = QUESTION_TIME_LIMIT_SECONDS || 60;
const MIN_RESPONSE_SECONDS = QUESTION_MIN_RESPONSE_SECONDS || 30;
const MAX_QUESTIONS = 8;

function normalizeClientSessionWithBlueprint(serverSess, fallbackExperience = "mid", previousQuestions = []) {
  if (!serverSess || typeof serverSess !== "object") return serverSess;
  const resolvedExp = normalizeExperienceLevel(serverSess.experienceLevel || serverSess.level || fallbackExperience);
  const bp = getExperienceBlueprint(resolvedExp);
  const hasServerLevelMeta = Boolean(serverSess.levelTotalQuestions);

  const targetLevelTotal = hasServerLevelMeta
    ? Math.min(MAX_QUESTIONS, Math.max(1, Number(serverSess.levelTotalQuestions) || bp.totalQuestions))
    : bp.totalQuestions;
  const serverMax = Number(serverSess.maxQuestions);
  const effectiveMax = serverSess.extended
    ? targetLevelTotal
    : Number.isFinite(serverMax) && serverMax > 0
    ? Math.min(targetLevelTotal, serverMax)
    : DEFAULT_SESSION_QUESTIONS;

  const baseQuestions =
    Array.isArray(serverSess.questions) && serverSess.questions.length > 0
      ? [...serverSess.questions]
      : Array.isArray(previousQuestions)
      ? [...previousQuestions]
      : [];

  if (Array.isArray(previousQuestions) && previousQuestions.length > baseQuestions.length) {
    const seenIds = new Set(baseQuestions.map((q) => q?.id).filter(Boolean));
    const seenTexts = new Set(
      baseQuestions.map((q) => String(q?.questionText || q?.question || "").toLowerCase().trim()).filter(Boolean)
    );
    for (const pq of previousQuestions) {
      if (baseQuestions.length >= targetLevelTotal) break;
      const pqText = String(pq?.questionText || pq?.question || "").toLowerCase().trim();
      if ((pq?.id && seenIds.has(pq.id)) || (pqText && seenTexts.has(pqText))) continue;
      if (pq?.id) seenIds.add(pq.id);
      if (pqText) seenTexts.add(pqText);
      baseQuestions.push(pq);
    }
  }

  if (baseQuestions.length > 0 && baseQuestions.length < targetLevelTotal) {
    const companyId = serverSess.courseId === "company-specific" ? serverSess.companyId : null;
    const allocated = allocateInterviewQuestions({
      count: targetLevelTotal + 4,
      courseId: serverSess.courseId || "ai-engineering",
      companyId,
      moduleId: serverSess.moduleId || "all",
      subtopicId: serverSess.subtopicId && serverSess.subtopicId !== "all" ? serverSess.subtopicId : null,
      allowReuse: true,
    });
    const seenIds = new Set(baseQuestions.map((q) => q?.id).filter(Boolean));
    const seenTexts = new Set(
      baseQuestions.map((q) => String(q?.questionText || q?.question || "").toLowerCase().trim()).filter(Boolean)
    );
    for (const candidate of allocated) {
      if (baseQuestions.length >= targetLevelTotal) break;
      const candText = String(candidate?.questionText || candidate?.question || "").toLowerCase().trim();
      if ((candidate?.id && seenIds.has(candidate.id)) || (candText && seenTexts.has(candText))) continue;
      if (candidate?.id) seenIds.add(candidate.id);
      if (candText) seenTexts.add(candText);
      const slotIdx = baseQuestions.length;
      baseQuestions.push({
        ...candidate,
        difficulty:
          serverSess.difficulty && serverSess.difficulty !== "adaptive"
            ? serverSess.difficulty
            : bp.slotDifficultySequence[slotIdx] || candidate.difficulty || "medium",
        timeLimitSec: QUESTION_WINDOW_SECONDS,
      });
    }
  }

  return {
    ...serverSess,
    experienceLevel: serverSess.experienceLevel || resolvedExp,
    sprintMode: serverSess.sprintMode ?? true,
    sprintQuestions: serverSess.sprintQuestions || bp.sprintQuestions,
    keepGoingQuestions: serverSess.keepGoingQuestions ?? bp.keepGoingQuestions,
    levelTotalQuestions: targetLevelTotal,
    maxQuestions: effectiveMax,
    difficultyDistribution: serverSess.difficultyDistribution || bp.difficultyDistribution,
    questionTimeLimitSec: serverSess.questionTimeLimitSec || QUESTION_WINDOW_SECONDS,
    questionMinResponseSec: serverSess.questionMinResponseSec || MIN_RESPONSE_SECONDS,
    plannedDurationSeconds: serverSess.plannedDurationSeconds || bp.durationSeconds,
    timerDurationSeconds: hasServerLevelMeta
      ? serverSess.timerDurationSeconds || serverSess.durationSeconds || effectiveMax * QUESTION_WINDOW_SECONDS
      : effectiveMax * QUESTION_WINDOW_SECONDS,
    questions: baseQuestions,
  };
}

function getMicEnvironmentHints() {
  if (typeof navigator === "undefined") {
    return { isIosSafari: false, isAndroidChrome: false };
  }
  const ua = navigator.userAgent || "";
  const isIos = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isChrome = /Chrome/i.test(ua) && !/Edg/i.test(ua);
  return {
    isIosSafari: Boolean(isIos && isSafari),
    isAndroidChrome: Boolean(isAndroid && isChrome),
  };
}

function buildMicErrorHelpMessage(err, { missingCam = false, missingMic = false, blockedCam = false, blockedMic = false } = {}) {
  const name = err?.name || "";
  const { isIosSafari, isAndroidChrome } = getMicEnvironmentHints();

  if (typeof window !== "undefined" && !window.isSecureContext) {
    return "Camera and microphone access require a secure HTTPS connection to start an interview.";
  }
  if (missingCam && missingMic) {
    return "No camera or microphone was detected on this device. Connect both a working camera and microphone to start the interview.";
  }
  if (missingCam && !missingMic) {
    return "No camera was detected on this device. A working camera and microphone are both required to start the interview.";
  }
  if (!missingCam && missingMic) {
    return "No microphone was detected on this device. A working camera and microphone are both required to start the interview.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "A working camera and microphone are both required, but one or both devices were not found on this computer.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Your camera or microphone is busy in another app or disabled by your operating system. Close other apps using your devices and try again.";
  }
  if (name === "OverconstrainedError") {
    return "Your camera or microphone could not meet the required media settings. Check your device settings and try again.";
  }
  if (blockedCam && blockedMic) {
    return "Camera and microphone permissions were denied. Allow both in your browser address bar settings to start the interview.";
  }
  if (isIosSafari) {
    return "Camera or microphone access is blocked on Safari. Open Settings -> Safari (or tap AA -> Website Settings) and allow both Camera and Microphone.";
  }
  if (isAndroidChrome) {
    return "Camera or microphone access is blocked on Chrome. Tap the settings icon next to the URL bar -> Permissions and allow both Camera and Microphone.";
  }
  return "Both camera and microphone access are required to start an interview. Allow both permissions in your browser address bar and try again.";
}

function createLocalMockSession(
  courseId = "ai-engineering",
  moduleId = "all",
  maxQuestions = DEFAULT_SESSION_QUESTIONS,
  level = "mid",
  focusQuestion = "",
  meta = {}
) {
  const companyId = courseId === "company-specific" ? meta?.companyId || COMPANY_PROFILES[0]?.id || "google" : meta?.companyId || null;
  const course = getCourseById(courseId, companyId);
  const moduleObj = getModuleById(courseId, moduleId, companyId);
  const resolvedExp = normalizeExperienceLevel(meta?.experienceLevel || level);
  const blueprint = getExperienceBlueprint(resolvedExp);

  const allocated = allocateInterviewQuestions({
    count: blueprint.totalQuestions,
    courseId,
    companyId,
    moduleId,
    subtopicId: meta?.subtopicId && meta.subtopicId !== "all" ? meta.subtopicId : null,
  });

  const sessionQuestions = (allocated.length > 0 ? allocated : [FALLBACK_AI_QUESTION])
    .slice(0, blueprint.totalQuestions)
    .map((q, idx) => ({
      ...q,
      difficulty:
        meta?.difficulty && meta.difficulty !== "adaptive"
          ? meta.difficulty
          : blueprint.slotDifficultySequence[idx] || q.difficulty || "medium",
      timeLimitSec: QUESTION_WINDOW_SECONDS,
    }));
  if (focusQuestion && focusQuestion.trim().length >= 8 && sessionQuestions.length > 0) {
    sessionQuestions[0] = {
      ...sessionQuestions[0],
      id: `local_focus_${Date.now().toString(36)}`,
      question: focusQuestion.trim(),
      questionText: focusQuestion.trim(),
    };
  }
  const isAll = !moduleId || moduleId === "all";
  const roleName =
    meta?.role ||
    (isAll ? `${course.title} Mock` : `${course.title} - ${moduleObj.title}`);

  return {
    id: "local_session_" + Date.now(),
    courseId: course.id,
    categoryId: course.id,
    companyId,
    companyName: course.companyName || null,
    simulationDisclaimer: course.simulationDisclaimer || null,
    subtype: course.subtype || "core-engineering",
    moduleId,
    subtopicId: meta?.subtopicId && meta.subtopicId !== "all" ? meta.subtopicId : null,
    level,
    experienceLevel: resolvedExp,
    difficulty: meta?.difficulty || "adaptive",
    interviewRound: meta?.interviewRound || "all",
    role: roleName,
    track: isAll ? course.title : moduleObj.title,
    badge: course.badge,
    status: "PENDING",
    currentQuestionIndex: 0,
    timerDurationSeconds: DEFAULT_SESSION_DURATION_SECONDS,
    plannedDurationSeconds: blueprint.durationSeconds,
    questionTimeLimitSec: QUESTION_WINDOW_SECONDS,
    sprintMode: true,
    sprintQuestions: blueprint.sprintQuestions,
    maxQuestions: DEFAULT_SESSION_QUESTIONS,
    levelTotalQuestions: blueprint.totalQuestions,
    keepGoingQuestions: blueprint.keepGoingQuestions,
    difficultyDistribution: blueprint.difficultyDistribution,
    questions: sessionQuestions,
    answers: [],
  };
}

class InterviewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[InterviewRoom ErrorBoundary caught error]:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f6f4ee] flex flex-col items-center justify-center p-6 text-center text-[#18181b]">
          <div className="max-w-md w-full rounded-2xl border border-rose-200 bg-white p-6 shadow-xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle size={24} />
            </div>
            <h2 className="text-lg font-bold text-stone-900">Interview Session Interrupted</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              An unexpected display issue occurred in the interview room. Your session state is preserved.
            </p>
            {this.state.error?.message && (
              <pre className="text-[10px] text-rose-600 bg-rose-50 p-2 rounded-lg font-mono text-left overflow-auto max-h-24">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="flex-1 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white py-2.5 text-xs font-bold transition shadow-sm"
              >
                Retry Room
              </button>
              <button
                onClick={() => (window.location.href = "/")}
                className="rounded-xl border border-stone-200 bg-stone-100 hover:bg-stone-200 text-stone-700 px-4 py-2.5 text-xs font-bold transition"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function InterviewRoomInner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeReportId } = useParams();
  const { goBack } = useSafeBack("/");
  const auth = useAuth();
  const authRef = useRef(auth);
  authRef.current = auth;
  const logout = auth?.logout || (() => { window.location.replace("/"); });
  const searchParams = new URLSearchParams(location.search);
  const queryCourseId = searchParams.get("courseId");
  const queryModuleId = searchParams.get("moduleId");
  const targetReportId = routeReportId || searchParams.get("id") || null;
  const isResultsRoute = location.pathname.startsWith("/interview/results");

  const getCandidateUid = useCallback(() => {
    const authUid = authRef.current?.user?.id || authRef.current?.user?.email || null;
    if (authUid) return String(authUid);
    return getOrCreateGuestSessionId();
  }, []);

  const buildInterviewHeaders = useCallback((includeJson = true) => {
    const currentAuth = authRef.current;
    const authToken = currentAuth?.token || getStoredToken() || "";
    const guestUid = currentAuth?.user?.id || currentAuth?.user?.email || getOrCreateGuestSessionId();
    const deviceId = getOrCreateGuestDeviceId();
    const activeSid =
      activeSessionRef.current?.id ||
      (typeof window !== "undefined" ? localStorage.getItem("prepwise_interview_session_id") : null);
    const guestToken = activeSid ? getGuestSessionToken(activeSid) : "";
    const baseHeaders = {
      "x-guest-session-id": String(guestUid),
      "x-device-id": String(deviceId),
    };
    if (guestToken) {
      baseHeaders["x-guest-session-token"] = guestToken;
    }
    try {
      const persTok = typeof window !== "undefined" ? sessionStorage.getItem("prepspaces_pers_token") : "";
      if (persTok) baseHeaders["x-personalization-token"] = persTok;
    } catch {}
    if (includeJson) {
      baseHeaders["Content-Type"] = "application/json";
    }
    const headers = buildTokenAuthHeaders(authToken, baseHeaders);
    return { headers, authToken, guestUid: String(guestUid), deviceId: String(deviceId) };
  }, []);

  const buildAuthHeaders = useCallback(
    (extra = {}) => ({
      ...buildInterviewHeaders(false).headers,
      ...extra,
    }),
    [buildInterviewHeaders]
  );

  // Media references
  const cameraVideoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const micEnabledRef = useRef(false);
  const desiredListeningRef = useRef(false);
  const isRecognizingRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const isEndingRef = useRef(false);
  const answersRef = useRef([]);

  // Web Audio API & VAD (Silence-Based Chunking) references
  const audioContextRef = useRef(null);
  const analyserNodeRef = useRef(null);
  const vadIntervalRef = useRef(null);
  const activeVadSessionRef = useRef({
    chunks: [],
    startTime: 0,
    hasSpoken: false,
    peakVolume: 0,
  });
  const utteranceStartTimeRef = useRef(null);
  const hasSpokenInUtteranceRef = useRef(false);
  const lastSpeechTimeRef = useRef(null);
  const peakVolumeInUtteranceRef = useRef(0);
  const activeTranscribeCountRef = useRef(0);
  const ttsSafetyTimeoutRef = useRef(null);
  const isPlayingQuestionRef = useRef(false);
  const currentQuestionTokenRef = useRef(1);
  const recognitionTokenRef = useRef(1);

  // Session & Question state (Backend owned)
  const [session, setSession] = useState(null);
  const activeSessionRef = useRef(null);
  activeSessionRef.current = session;
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const currentQuestionRef = useRef(null);
  currentQuestionRef.current = currentQuestion;
  const playQuestionAudioRef = useRef(null);
  const stopQuestionAudioRef = useRef(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [finalReport, setFinalReport] = useState(() => {
    if (!isResultsRoute) return null;
    const stateReport = location.state?.report;
    if (
      stateReport &&
      (!targetReportId || stateReport?.interview_id === targetReportId) &&
      (!auth?.user?.id || !stateReport?.owner_user_id || stateReport.owner_user_id === auth.user.id)
    ) {
      return stateReport;
    }
    if (targetReportId && SESSION_REPORT_MEMORY_CACHE.has(targetReportId)) {
      const memReport = SESSION_REPORT_MEMORY_CACHE.get(targetReportId);
      if (!auth?.user?.id || !memReport?.owner_user_id || memReport.owner_user_id === auth.user.id) {
        return memReport;
      }
    }
    if (!targetReportId) return null;
    try {
      const raw = sessionStorage.getItem("prepspaces_last_interview_report");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed?.interview_id === targetReportId &&
          (!auth?.user?.id || !parsed?.owner_user_id || parsed.owner_user_id === auth.user.id)
        ) {
          return parsed;
        }
      }
    } catch {}
    return null;
  });
  const finalReportRef = useRef(null);
  finalReportRef.current = finalReport;
  const [reportStudio, setReportStudio] = useState(() => {
    if (isResultsRoute && targetReportId && SESSION_STUDIO_MEMORY_CACHE.has(targetReportId)) {
      return SESSION_STUDIO_MEMORY_CACHE.get(targetReportId);
    }
    return { rewrites: {}, retries: {} };
  });
  const [pastReports, setPastReports] = useState([]);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [retryingSynthesis, setRetryingSynthesis] = useState(false);
  const [retryError, setRetryError] = useState(null);
  const [q1PreviewData, setQ1PreviewData] = useState(null);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const transcriptionFailureRef = useRef(false);
  const inFlightAnswerSyncsRef = useRef([]);

  // Audio Playback & Groq Whisper transcription state
  const [ttsStatus, setTtsStatus] = useState("idle"); // "idle" | "loading" | "playing" | "paused" | "ended"
  const ttsStatusRef = useRef("idle");
  const [isPlayingQuestion, setIsPlayingQuestion] = useState(false);
  const [isWhisperTranscribing, setIsWhisperTranscribing] = useState(false);
  const [ttsBlockedNotice, setTtsBlockedNotice] = useState("");
  const ttsPlaybackIdRef = useRef(0);
  const ttsUnlockAudioCtxRef = useRef(null);
  const ttsAudioElRef = useRef(null);
  const ttsAudioUnlockedRef = useRef(false);
  const ttsAudioCacheRef = useRef(new Map());
  const ttsPendingFetchesRef = useRef(new Map());
  const ttsAbortControllerRef = useRef(null);

  const setTtsPlaybackStatus = useCallback((nextStatus) => {
    ttsStatusRef.current = nextStatus;
    setTtsStatus(nextStatus);
    const playing = nextStatus === "playing";
    isPlayingQuestionRef.current = playing;
    setIsPlayingQuestion(playing);
  }, []);

  const prefill = React.useMemo(
    () => parseInterviewPrefillParams(location.search || ""),
    [location.search]
  );

  // Media state: Voice/Video requires BOTH live camera & mic; Text Mode requires neither; Demo Q1 needs neither
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [includeCameraPreview, setIncludeCameraPreview] = useState(true);
  const [textOnlyMode, setTextOnlyMode] = useState(() => prefill.mode === "text");
  const [micExplainConfirmed, setMicExplainConfirmed] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [micError, setMicError] = useState("");
  const [permissionError, setPermissionError] = useState("");
  const startingInterviewRef = useRef(false);
  const [guestQuotaError, setGuestQuotaError] = useState("");
  const [guestGateFeedback, setGuestGateFeedback] = useState(null);
  const googleGateRef = useRef(null);
  const [inlineAuthError, setInlineAuthError] = useState("");
  const cameraEnabledRef = useRef(false);

  // Speech Recognition & Turn-Taking state ("AI_SPEAKING" | "USER_LISTENING" | "MUTED")
  const [, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [turnState, setTurnState] = useState("USER_LISTENING");
  const turnStateRef = useRef("USER_LISTENING");
  const echoFadeTimeoutRef = useRef(null);

  const updateTurnState = useCallback((newState) => {
    turnStateRef.current = newState;
    setTurnState(newState);
  }, []);

  // Category, Mode, Company, Module & Experience Selection (prefilled from URL when available)
  const [selectedSubtype, setSelectedSubtype] = useState(() => (prefill.hasPrefill && prefill.subtype ? prefill.subtype : "all"));
  const [selectedCourse, setSelectedCourse] = useState(() => {
    if (prefill.courseId) return prefill.courseId;
    return queryCourseId && getCourseById(queryCourseId)?.id === queryCourseId ? queryCourseId : "ai-engineering";
  });
  const [selectedCompany, setSelectedCompany] = useState(() => prefill.companyId || COMPANY_PROFILES[0]?.id || "google");
  const [selectedModule, setSelectedModule] = useState(() => prefill.moduleId || queryModuleId || "all");
  const [selectedSubtopic, setSelectedSubtopic] = useState(() => prefill.subtopicId || "all");
  const [selectedRole, setSelectedRole] = useState(() => (prefill.hasPrefill && prefill.roleLabel ? prefill.roleLabel : ""));
  const [selectedRound, setSelectedRound] = useState(() => prefill.interviewRound || "all");
  const [selectedDifficulty, setSelectedDifficulty] = useState(() => prefill.difficulty || "adaptive");
  const personalizationActiveRef = useRef(false);
  const [selectedExperience, setSelectedExperience] = useState(() => prefill.experienceLevel || normalizeExperienceLevel(prefill.level || "mid"));
  const [selectedLevel, setSelectedLevel] = useState(() => prefill.level || toLegacyLevel(prefill.experienceLevel || "mid"));

  const activeCompanyForConfig = selectedCourse === "company-specific" ? selectedCompany : null;
  const currentCourse = React.useMemo(
    () => getCourseById(selectedCourse, activeCompanyForConfig),
    [selectedCourse, activeCompanyForConfig]
  );
  const selectedModuleObj = React.useMemo(
    () => getModuleById(selectedCourse, selectedModule, activeCompanyForConfig),
    [selectedCourse, selectedModule, activeCompanyForConfig]
  );
  const availableCategories = React.useMemo(
    () =>
      selectedSubtype === "all"
        ? ALL_INTERVIEW_CATEGORIES
        : ALL_INTERVIEW_CATEGORIES.filter((c) => c.subtype === selectedSubtype),
    [selectedSubtype]
  );
  const availableRoles = React.useMemo(
    () => getRolesForConfig(selectedCourse, activeCompanyForConfig),
    [selectedCourse, activeCompanyForConfig]
  );
  const availableRounds = React.useMemo(
    () => getRoundsForConfig(selectedCourse, activeCompanyForConfig, selectedRole || null),
    [selectedCourse, activeCompanyForConfig, selectedRole]
  );
  const availableSubtopics = React.useMemo(
    () => selectedModuleObj?.subtopics || [],
    [selectedModuleObj]
  );

  // Compulsory 60-second per-question timer + mandatory 30-second minimum response time lock
  const [timeRemaining, setTimeRemaining] = useState(QUESTION_WINDOW_SECONDS);
  const [minSubmitRemaining, setMinSubmitRemaining] = useState(MIN_RESPONSE_SECONDS);
  const [submitValidationNotice, setSubmitValidationNotice] = useState("");
  const [lockedQuestionKey, setLockedQuestionKey] = useState(null);
  const questionDeadlineRef = useRef(null);
  const questionStartRef = useRef(null);
  const submitBtnRef = useRef(null);
  const timeoutHandledForQuestionRef = useRef(new Set());
  const submissionKeyByQuestionRef = useRef(new Map());
  const handleSubmitAnswerRef = useRef(null);
  const [activeTab, setActiveTab] = useState("preflight"); // 'preflight', 'interview', 'q1_preview', 'guest_gate', 'milestone', 'report'
  const [resumableSession, setResumableSession] = useState(null);
  const [expandedQuestion, setExpandedQuestion] = useState(null);
  const {
    setFloatingSuppressed,
    openFeedback,
    pendingInterviewFeedbackId,
    syncPendingInterviewFeedback,
  } = useFeedback();
  const compulsoryPromptedForIdRef = useRef(null);

  useEffect(() => {
    setFloatingSuppressed(activeTab === "interview");
    return () => setFloatingSuppressed(false);
  }, [activeTab, setFloatingSuppressed]);

  useEffect(() => {
    if (!(isResultsRoute || activeTab === "report") || reportLoading || !finalReport) {
      return;
    }
    try {
      const pendingId = sessionStorage.getItem(PENDING_INTERVIEW_FEEDBACK_KEY);
      if (!pendingId) {
        compulsoryPromptedForIdRef.current = null;
        return;
      }
      if (compulsoryPromptedForIdRef.current !== pendingId) {
        compulsoryPromptedForIdRef.current = pendingId;
        syncPendingInterviewFeedback();
        openFeedback({
          category: "AI Interview experience",
          entryPoint: "interview_completion_compulsory",
          required: true,
          interviewId: pendingId,
        });
      }
    } catch {
      // Ignore storage access errors
    }
  }, [
    isResultsRoute,
    activeTab,
    reportLoading,
    finalReport,
    openFeedback,
    syncPendingInterviewFeedback,
  ]);

  // Analytics deduplication refs & selection refs (avoids re-binding startCamera / stale closures)
  const selectedCourseRef = useRef(selectedCourse);
  const selectedCompanyRef = useRef(selectedCompany);
  const selectedModuleRef = useRef(selectedModule);
  const selectedSubtopicRef = useRef(selectedSubtopic);
  const selectedRoleRef = useRef(selectedRole);
  const selectedRoundRef = useRef(selectedRound);
  const selectedDifficultyRef = useRef(selectedDifficulty);
  const selectedExperienceRef = useRef(selectedExperience);
  useEffect(() => {
    selectedCourseRef.current = selectedCourse;
    selectedCompanyRef.current = selectedCompany;
    selectedModuleRef.current = selectedModule;
    selectedSubtopicRef.current = selectedSubtopic;
    selectedRoleRef.current = selectedRole;
    selectedRoundRef.current = selectedRound;
    selectedDifficultyRef.current = selectedDifficulty;
    selectedExperienceRef.current = selectedExperience;
  }, [
    selectedCourse,
    selectedCompany,
    selectedModule,
    selectedSubtopic,
    selectedRole,
    selectedRound,
    selectedDifficulty,
    selectedExperience,
  ]);
  const setupTrackedRef = useRef(false);
  const lastMicPermOutcomeRef = useRef(null);
  const textModeTrackedSessionRef = useRef(null);
  const startedSessionTrackedRef = useRef(null);
  const completedSessionTrackedRef = useRef(null);
  const feedbackTrackedReportRef = useRef(null);

  const trackTextModeSelected = useCallback((inputSource = "typed_input") => {
    const sessKey = activeSessionRef.current?.id || "local";
    if (textModeTrackedSessionRef.current === sessKey) return;
    textModeTrackedSessionRef.current = sessKey;
    trackEvent("text_mode_selected", {
      topic: activeSessionRef.current?.courseId || selectedCourseRef.current,
      module_id: activeSessionRef.current?.moduleId || selectedModuleRef.current,
      input_source: inputSource,
    });
  }, []);

  useEffect(() => {
    if (activeTab === "preflight" && session?.id && !setupTrackedRef.current) {
      setupTrackedRef.current = true;
      trackEvent("interview_setup_started", {
        topic: session.courseId || selectedCourse,
        role: currentCourse?.title,
        module_id: session.moduleId || selectedModule,
      });
    }
  }, [activeTab, session?.id, session?.courseId, session?.moduleId, selectedCourse, selectedModule, currentCourse?.title]);

  useEffect(() => {
    if (activeTab === "report" && finalReport) {
      const reportKey = `${session?.id || "report"}:${finalReport.overall_rating ?? finalReport.overallScore ?? "ready"}`;
      if (feedbackTrackedReportRef.current !== reportKey) {
        feedbackTrackedReportRef.current = reportKey;
        trackEvent("feedback_viewed", {
          topic: session?.courseId || selectedCourse,
          role: currentCourse?.title,
        });
      }
    }
  }, [activeTab, finalReport, session?.id, session?.courseId, selectedCourse, currentCourse?.title]);

  // Centralized Slot Allocation, FIFO Waiting Queue & Cooldown Notification state
  const [queueState, setQueueState] = useState({
    isQueued: false,
    position: null,
    candidatesAhead: null,
    total: null,
    waitingStatus: null,
    admittedConfirmation: false,
    estimatedWaitSeconds: null,
    message: null,
  });
  const [queueError, setQueueError] = useState("");
  const [serviceCooldownNotice, setServiceCooldownNotice] = useState("");
  const queuePollTimerRef = useRef(null);

  // Full-Screen & ESC Protection Proctoring state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [isInterviewPaused, setIsInterviewPaused] = useState(false);
  const [exitEvents, setExitEvents] = useState([]);
  const isExitWarningOpenRef = useRef(false);
  const pauseStartTimeRef = useRef(null);

  // Phase 1 Basic Interview Security state (additive — consent, conflict, transition guards)
  const [integrityConsent, setIntegrityConsent] = useState(false);
  const [integrityConsentError, setIntegrityConsentError] = useState("");
  const [sessionConflictError, setSessionConflictError] = useState("");
  const integrityConsentRef = useRef(false);
  integrityConsentRef.current = integrityConsent;
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const integrityReporterRef = useRef(null);
  const clientInstanceIdRef = useRef(null);
  const tabHiddenRef = useRef(false);
  const wasFullscreenActiveRef = useRef(false);
  const camInterruptedRef = useRef(false);
  const micInterruptedRef = useRef(false);

  // Keep integrity reporter bound to the active session ID
  useEffect(() => {
    const sid = session?.id || null;
    if (!sid || String(sid).startsWith("local_")) {
      integrityReporterRef.current = null;
      return;
    }
    if (session?.integrityConsent?.granted) {
      setIntegrityConsent(true);
      integrityConsentRef.current = true;
    }
    integrityReporterRef.current = createIntegrityReporter({
      apiUrl: API_URL,
      sessionId: sid,
      getHeaders: () => buildInterviewHeaders(false).headers,
      hasConsent: () => Boolean(integrityConsentRef.current),
      getMode: () => (textOnlyModeRef.current ? "text" : "voice"),
    });
  }, [session?.id, session?.integrityConsent?.granted, buildInterviewHeaders]);

  // Active interview heartbeat (15s) & page-unload cleanup so abandoned sessions/queue entries free slots reliably
  useEffect(() => {
    if (!session?.id || session.id.startsWith("local_")) return;
    if (activeTab !== "interview" && !queueState.isQueued) return;

    let cancelled = false;
    let hbTimer = null;

    const sendHeartbeat = (explicitInstanceId = null) => {
      const instId = explicitInstanceId || clientInstanceIdRef.current || getOrCreateClientInstanceId(session.id);
      const hbHeaders = buildAuthHeaders(
        instId ? { "x-client-instance-id": instId } : {}
      );
      fetch(`${API_URL}/api/interviews/${session.id}/heartbeat`, {
        method: "POST",
        credentials: "include",
        headers: hbHeaders,
        keepalive: true,
      })
        .then(async (res) => {
          if (cancelled) return;
          if (res.status === 409) {
            const data = await res.json().catch(() => ({}));
            if (data.conflict || data.error === "SESSION_CONFLICT") {
              setSessionConflictError(
                data.message ||
                  "This interview session is currently active in another browser tab or device. Please close the other window to continue here."
              );
            }
          } else if (res.ok) {
            setSessionConflictError("");
          }
        })
        .catch(() => {});
    };

    acquireTabClientInstanceId(session.id).then(({ clientInstanceId, wasDuplicateTab }) => {
      if (cancelled) return;
      clientInstanceIdRef.current = clientInstanceId;
      // If sessionStorage was cloned by browser tab duplication, probe backend immediately!
      if (wasDuplicateTab) {
        sendHeartbeat(clientInstanceId);
      }
    });

    if (activeTab === "interview") {
      hbTimer = setInterval(() => sendHeartbeat(), 15000);
    }

    const handleUnload = () => {
      const instId = clientInstanceIdRef.current || getOrCreateClientInstanceId(session.id);
      releaseTabInstanceLock(session.id);
      if (!isEndingRef.current) {
        try {
          const unloadHeaders = buildAuthHeaders({
            "x-release-instance": "1",
            ...(instId ? { "x-client-instance-id": instId } : {}),
          });
          fetch(`${API_URL}/api/interviews/${session.id}/leave-queue`, {
            method: "POST",
            credentials: "include",
            headers: unloadHeaders,
            keepalive: true,
          }).catch(() => {});
        } catch (_) {}
      }
    };
    window.addEventListener("pagehide", handleUnload);

    return () => {
      cancelled = true;
      if (hbTimer) clearInterval(hbTimer);
      window.removeEventListener("pagehide", handleUnload);
    };
  }, [session?.id, activeTab, queueState.isQueued]);

  /* =========================================================
     VIDEO CALLBACK REFS (Ensures srcObjects attach immediately)
  ========================================================= */
  const setCameraVideoNode = useCallback((node) => {
    cameraVideoRef.current = node;
    if (node && streamRef.current) {
      if (node.srcObject !== streamRef.current) {
        node.srcObject = streamRef.current;
      }
      node.play().catch((err) => console.warn("Camera video play on attach error:", err));
    }
  }, []);

  /* =========================================================
     MANDATORY MEDIA INITIALIZATION (CAMERA + MICROPHONE REQUIRED)
  ========================================================= */
  const hasLiveMediaStream = useCallback((stream) => {
    if (!stream) return { hasLiveVideo: false, hasLiveAudio: false };
    const videoTracks = typeof stream.getVideoTracks === "function" ? stream.getVideoTracks() : [];
    const audioTracks = typeof stream.getAudioTracks === "function" ? stream.getAudioTracks() : [];
    const hasLiveVideo = videoTracks.some((t) => t.readyState === "live");
    const hasLiveAudio = audioTracks.some((t) => t.readyState === "live");
    return { hasLiveVideo, hasLiveAudio };
  }, []);

  const stopMediaStream = useCallback((stream) => {
    if (!stream || typeof stream.getTracks !== "function") return;
    stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {}
    });
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    setPermissionError("");
    setMicError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      const msg = buildMicErrorHelpMessage({ name: "NotSupportedError" });
      setCameraError(msg);
      setMicError(msg);
      setPermissionError(msg);
      setCameraReady(false);
      setMicReady(false);
      return false;
    }

    try {
      if (streamRef.current) {
        stopMediaStream(streamRef.current);
        streamRef.current = null;
      }

      // Proactive hardware check where enumerateDevices reports physical inputs
      try {
        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          if (devices.length > 0) {
            const hasAudioDevice = devices.some((d) => d.kind === "audioinput");
            const hasVideoDevice = devices.some((d) => d.kind === "videoinput");
            if (!hasAudioDevice || !hasVideoDevice) {
              const msg = buildMicErrorHelpMessage(
                { name: "NotFoundError" },
                { missingCam: !hasVideoDevice, missingMic: !hasAudioDevice }
              );
              if (!hasVideoDevice) setCameraError("No camera detected.");
              if (!hasAudioDevice) setMicError("No microphone detected.");
              setPermissionError(msg);
              setCameraReady(false);
              setMicReady(false);
              setCameraEnabled(false);
              cameraEnabledRef.current = false;
              setMicEnabled(false);
              micEnabledRef.current = false;
              return false;
            }
          }
        }
      } catch {
        // Continue to real getUserMedia validation if enumerateDevices is restricted
      }

      const audioConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      };
      const videoConstraints = {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: "user",
      };

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: audioConstraints,
        });
      } catch (combinedErr) {
        // Probe each device individually so we report the exact missing/denied/disabled device
        let camOk = false;
        let micOk = false;
        let camErr = null;
        let micErr = null;
        try {
          const tmpVid = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          camOk = tmpVid.getVideoTracks().some((t) => t.readyState === "live");
          stopMediaStream(tmpVid);
        } catch (ve) {
          camErr = ve;
        }
        try {
          const tmpAud = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
          micOk = tmpAud.getAudioTracks().some((t) => t.readyState === "live");
          stopMediaStream(tmpAud);
        } catch (ae) {
          micErr = ae;
        }

        const missingCam = !camOk && (camErr?.name === "NotFoundError" || camErr?.name === "DevicesNotFoundError");
        const missingMic = !micOk && (micErr?.name === "NotFoundError" || micErr?.name === "DevicesNotFoundError");
        const blockedCam = !camOk && camErr?.name === "NotAllowedError";
        const blockedMic = !micOk && micErr?.name === "NotAllowedError";
        const detailErr = !camOk ? camErr || combinedErr : !micOk ? micErr || combinedErr : combinedErr;

        const msg = buildMicErrorHelpMessage(detailErr, {
          missingCam,
          missingMic,
          blockedCam,
          blockedMic,
        });
        setCameraError(!camOk ? (missingCam ? "Camera not detected." : blockedCam ? "Camera permission denied." : "Camera unavailable.") : "");
        setMicError(!micOk ? (missingMic ? "Microphone not detected." : blockedMic ? "Microphone permission denied." : "Microphone unavailable.") : "");
        setPermissionError(msg);
        setCameraReady(false);
        setMicReady(false);
        setCameraEnabled(false);
        cameraEnabledRef.current = false;
        setMicEnabled(false);
        micEnabledRef.current = false;
        if (lastMicPermOutcomeRef.current !== "denied") {
          lastMicPermOutcomeRef.current = "denied";
          trackEvent("mic_permission_denied", {
            topic: selectedCourseRef.current,
            module_id: selectedModuleRef.current,
            reason: detailErr?.name || "permission_error",
          });
        }
        return false;
      }

      const { hasLiveVideo, hasLiveAudio } = hasLiveMediaStream(stream);
      if (!hasLiveVideo || !hasLiveAudio) {
        stopMediaStream(stream);
        const msg = buildMicErrorHelpMessage(
          { name: "NotFoundError" },
          { missingCam: !hasLiveVideo, missingMic: !hasLiveAudio }
        );
        setCameraError(!hasLiveVideo ? "Live camera video track unavailable." : "");
        setMicError(!hasLiveAudio ? "Live microphone audio track unavailable." : "");
        setPermissionError(msg);
        setCameraReady(false);
        setMicReady(false);
        setCameraEnabled(false);
        cameraEnabledRef.current = false;
        setMicEnabled(false);
        micEnabledRef.current = false;
        return false;
      }

      streamRef.current = stream;

      stream.getAudioTracks().forEach((track) => {
        track.enabled = true;
        track.onended = () => {
          setMicReady(false);
          setMicEnabled(false);
          micEnabledRef.current = false;
          setMicError("Microphone disconnected. Reconnect your microphone to continue.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !micInterruptedRef.current) {
            micInterruptedRef.current = true;
            integrityReporterRef.current?.report("MICROPHONE_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_ended" },
            });
          }
        };
        track.onmute = () => {
          setMicError("Microphone appears muted or disabled by your operating system.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !micInterruptedRef.current) {
            micInterruptedRef.current = true;
            integrityReporterRef.current?.report("MICROPHONE_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_muted" },
            });
          }
        };
        track.onunmute = () => {
          setMicError("");
          setMicReady(true);
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && micInterruptedRef.current) {
            micInterruptedRef.current = false;
            integrityReporterRef.current?.report("MICROPHONE_RESTORED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_unmuted" },
            });
          }
        };
      });

      stream.getVideoTracks().forEach((track) => {
        track.enabled = true;
        track.onended = () => {
          setCameraReady(false);
          setCameraEnabled(false);
          cameraEnabledRef.current = false;
          setCameraError("Camera disconnected. Reconnect your camera to continue.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !camInterruptedRef.current) {
            camInterruptedRef.current = true;
            integrityReporterRef.current?.report("CAMERA_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_ended" },
            });
          }
        };
        track.onmute = () => {
          setCameraError("Camera video appears paused or disabled by your operating system.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !camInterruptedRef.current) {
            camInterruptedRef.current = true;
            integrityReporterRef.current?.report("CAMERA_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_muted" },
            });
          }
        };
        track.onunmute = () => {
          setCameraError("");
          setCameraReady(true);
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && camInterruptedRef.current) {
            camInterruptedRef.current = false;
            integrityReporterRef.current?.report("CAMERA_RESTORED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "track_unmuted" },
            });
          }
        };
      });

      // If recovering from an earlier interruption via retry/reconnect, emit restored events
      if (activeTabRef.current === "interview" && !textOnlyModeRef.current) {
        if (camInterruptedRef.current) {
          camInterruptedRef.current = false;
          integrityReporterRef.current?.report("CAMERA_RESTORED", {
            questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
            metadata: { reason: "device_reconnected" },
          });
        }
        if (micInterruptedRef.current) {
          micInterruptedRef.current = false;
          integrityReporterRef.current?.report("MICROPHONE_RESTORED", {
            questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
            metadata: { reason: "device_reconnected" },
          });
        }
      }

      cameraEnabledRef.current = true;
      setCameraEnabled(true);
      setIncludeCameraPreview(true);
      setCameraReady(true);
      micEnabledRef.current = true;
      setMicEnabled(true);
      setMicReady(true);

      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
        cameraVideoRef.current.play().catch((e) => console.warn("Camera play error:", e));
      }

      setMicError("");
      setCameraError("");
      setPermissionError("");
      setTextOnlyMode(false);
      if (lastMicPermOutcomeRef.current !== "granted") {
        lastMicPermOutcomeRef.current = "granted";
        trackEvent("mic_permission_granted", {
          topic: selectedCourseRef.current,
          module_id: selectedModuleRef.current,
        });
      }
      return true;
    } catch (err) {
      console.warn("Media access error:", err);
      const helpfulMsg = buildMicErrorHelpMessage(err);
      setCameraError("Camera unavailable.");
      setMicError(helpfulMsg);
      setPermissionError(helpfulMsg);
      setCameraReady(false);
      setMicReady(false);
      setCameraEnabled(false);
      cameraEnabledRef.current = false;
      setMicEnabled(false);
      micEnabledRef.current = false;
      return false;
    }
  }, [hasLiveMediaStream, stopMediaStream]);

  // Listen for audio / video hardware device changes (unplugged headset/webcam, new device)
  useEffect(() => {
    if (!navigator.mediaDevices?.addEventListener) return;

    const handleDeviceChange = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasAudioInput = devices.some((d) => d.kind === "audioinput");
        const hasVideoInput = devices.some((d) => d.kind === "videoinput");
        if (!hasAudioInput) {
          setMicReady(false);
          setMicEnabled(false);
          micEnabledRef.current = false;
          setMicError("Microphone unplugged or no audio input device found.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !micInterruptedRef.current) {
            micInterruptedRef.current = true;
            integrityReporterRef.current?.report("MICROPHONE_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "device_unplugged" },
            });
          }
        }
        if (!hasVideoInput) {
          setCameraReady(false);
          setCameraEnabled(false);
          cameraEnabledRef.current = false;
          setCameraError("Camera unplugged or no video input device found.");
          if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !camInterruptedRef.current) {
            camInterruptedRef.current = true;
            integrityReporterRef.current?.report("CAMERA_INTERRUPTED", {
              questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
              metadata: { reason: "device_unplugged" },
            });
          }
        }
        if (streamRef.current) {
          const audioTracks = streamRef.current.getAudioTracks();
          const videoTracks = streamRef.current.getVideoTracks();
          if (hasAudioInput && (audioTracks.length === 0 || audioTracks.every((t) => t.readyState === "ended"))) {
            setMicReady(false);
            setMicError("Microphone disconnected. Reconnect it to continue.");
            if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !micInterruptedRef.current) {
              micInterruptedRef.current = true;
              integrityReporterRef.current?.report("MICROPHONE_INTERRUPTED", {
                questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
                metadata: { reason: "track_ended" },
              });
            }
          } else if (hasAudioInput) {
            setMicError("");
            setMicReady(true);
            if (activeTabRef.current === "interview" && !textOnlyModeRef.current && micInterruptedRef.current) {
              micInterruptedRef.current = false;
              integrityReporterRef.current?.report("MICROPHONE_RESTORED", {
                questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
                metadata: { reason: "device_available" },
              });
            }
          }
          if (hasVideoInput && (videoTracks.length === 0 || videoTracks.every((t) => t.readyState === "ended"))) {
            setCameraReady(false);
            setCameraError("Camera disconnected. Reconnect it to continue.");
            if (activeTabRef.current === "interview" && !textOnlyModeRef.current && !camInterruptedRef.current) {
              camInterruptedRef.current = true;
              integrityReporterRef.current?.report("CAMERA_INTERRUPTED", {
                questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
                metadata: { reason: "track_ended" },
              });
            }
          } else if (hasVideoInput) {
            setCameraError("");
            setCameraReady(true);
            if (activeTabRef.current === "interview" && !textOnlyModeRef.current && camInterruptedRef.current) {
              camInterruptedRef.current = false;
              integrityReporterRef.current?.report("CAMERA_RESTORED", {
                questionIndex: activeSessionRef.current?.currentQuestionIndex || 0,
                metadata: { reason: "device_available" },
              });
            }
          }
        }
      } catch (err) {
        console.warn("[InterviewRoom] Device change error:", err);
      }
    };

    navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", handleDeviceChange);
    };
  }, []);

  // Sync camera video element whenever activeTab, cameraReady, or cameraEnabled changes
  useEffect(() => {
    if (cameraVideoRef.current && streamRef.current) {
      if (cameraVideoRef.current.srcObject !== streamRef.current) {
        cameraVideoRef.current.srcObject = streamRef.current;
      }
      cameraVideoRef.current.play().catch(() => {});
    }
  }, [activeTab, cameraReady, cameraEnabled]);

  const toggleCamera = useCallback(() => {
    setCameraEnabled((prev) => {
      const next = !prev;
      cameraEnabledRef.current = next;
      if (streamRef.current) {
        streamRef.current.getVideoTracks().forEach((track) => {
          track.enabled = next;
        });
      }
      return next;
    });
  }, []);

  /* =========================================================
     GROQ WHISPER VAD (LOW-LATENCY SILENCE CHUNKING & TRANSCRIPTION)
     - Model: whisper-large-v3-turbo (Groq API via /api/transcribe proxy)
     - Silence detection: 600ms - 750ms end-of-speech pause threshold (680ms)
     - Max Chunk Duration cap: 4 - 5s (4500ms) for continuous progressive streaming
     - Audio format: Mono 16kHz WebM Opus at 28kbps low-overhead
     - Non-blocking / overlapping queue: Instant next recording without waiting for network
  ========================================================= */

  const VAD_SPEECH_THRESHOLD = 0.005; // Sensitive to natural voice on laptop & headset mics
  const VAD_SILENCE_DURATION_MS = 680; // 600ms - 750ms end-of-speech pause threshold
  const VAD_MIN_DURATION_MS = 300; // Filter short clicks/pops (< 0.3s)
  const VAD_MAX_DURATION_MS = 4500; // Flush & transcribe every 4-5s during continuous speech

  // 1. Dispatch finalized utterance blob to backend proxy (/api/transcribe)
  const dispatchToGroqWhisper = useCallback(async (audioBlob, token) => {
    if (!audioBlob || audioBlob.size < 400) return;
    if (token !== currentQuestionTokenRef.current) return;
    if (
      isPlayingQuestionRef.current ||
      turnStateRef.current === "AI_SPEAKING" ||
      (ttsAudioElRef.current && !ttsAudioElRef.current.paused) ||
      (typeof window !== "undefined" && window.speechSynthesis?.speaking)
    ) {
      return;
    }

    activeTranscribeCountRef.current++;
    setIsWhisperTranscribing(true);
    try {
      const currentSess = activeSessionRef.current;
      const sendTranscribe = async (allowBackup = false) => {
        const fd = new FormData();
        fd.append("file", audioBlob, "utterance.webm");
        if (currentSess?.engine !== "multi_provider") {
          fd.append("model", "whisper-large-v3-turbo");
        }
        fd.append("language", "en"); // Explicitly pass English
        if (currentSess?.id) fd.append("sessionId", currentSess.id);
        if (currentSess?.slotId) fd.append("slotId", currentSess.slotId);
        if (currentSess?.assignedKeyIndex) fd.append("assignedKeyIndex", String(currentSess.assignedKeyIndex));
        if (allowBackup) fd.append("allowBackupFallback", "1");

        return await fetch(`${API_URL}/api/transcribe`, {
          method: "POST",
          credentials: "include",
          headers: {
            ...buildInterviewHeaders(false).headers,
            "X-PrepSpaces-TwoPhase-Fallback": "1",
          },
          body: fd,
        });
      };

      let res = await sendTranscribe(false);
      let data = await res.json().catch(() => ({}));

      // Engine B (multi_provider) safe client audio recovery retry if Cloudflare STT fails transiently
      if (currentSess?.engine === "multi_provider" && res.status === 503 && data?.recoverable) {
        await new Promise((r) => setTimeout(r, 250));
        res = await sendTranscribe(false);
        data = await res.json().catch(() => ({}));
      }

      // Two-Phase Pre-Fallback Notification: show banner BEFORE executing backup Key 5 / Workers AI
      if (res.status === 202 && data.fallbackPending) {
        setServiceCooldownNotice(
          data.notificationMessage ||
            "AI service is temporarily busy. We are checking service availability and backup options. Your interview progress is safely saved and will be preserved."
        );
        await new Promise((r) => setTimeout(r, 80));
        res = await sendTranscribe(true);
        data = await res.json().catch(() => ({}));
      }

      if (data.notificationMessage) {
        setServiceCooldownNotice(data.notificationMessage);
      }

      let cleanText = "";
      if (res.ok && data.transcript) {
        cleanText = (data.transcript || "").trim();
      } else {
        if (import.meta.env.DEV) {
          console.warn("[VAD/Whisper] Backend transcribe status:", res.status);
        }
        transcriptionFailureRef.current = true;
      }

      // Invalidate if question changed while transcription was in flight
      if (token !== currentQuestionTokenRef.current) {
        return;
      }

      if (cleanText) {
        // Discard noise tokens or punctuation only
        const stripped = cleanText.replace(/^[.\s,!?]+|[.\s,!?]+$/g, "");
        if (stripped.length > 0) {
          if (token !== currentQuestionTokenRef.current) return;
          const activeQText = currentQuestionRef.current?.questionText || currentQuestionRef.current?.question || "";
          if (isQuestionEcho(cleanText, activeQText)) {
            if (import.meta.env.DEV) {
              console.log("[VAD/Whisper Guard] Discarded question echo:", cleanText);
            }
            return;
          }
          setTranscript((prev) => {
            if (token !== currentQuestionTokenRef.current) return prev;
            const existing = prev.trim();
            if (!existing) {
              finalTranscriptRef.current = cleanText;
              return cleanText;
            }
            // Prevent duplicate appends if identical phrase returned
            const normExisting = existing.toLowerCase();
            const normClean = cleanText.toLowerCase();
            if (normExisting.endsWith(normClean) || normExisting.includes(normClean)) {
              return prev;
            }
            const updated = `${existing} ${cleanText}`;
            finalTranscriptRef.current = updated;
            return updated;
          });
        }
      }
    } catch (err) {
      console.warn("[VAD/Whisper] Failed to send utterance to transcribe proxy:", err);
      transcriptionFailureRef.current = true;
    } finally {
      activeTranscribeCountRef.current = Math.max(0, activeTranscribeCountRef.current - 1);
      if (activeTranscribeCountRef.current === 0) {
        setIsWhisperTranscribing(false);
      }
    }
  }, []);

  // 2. Minimum Speech Filter & blob preparation
  const handleFinalizedUtterance = useCallback(
    (chunks, mimeType, durationMs, hadSpeech, peakVolume, token) => {
      // Discard if question has advanced or AI is speaking
      if (token !== currentQuestionTokenRef.current) {
        return;
      }
      if (
        isPlayingQuestionRef.current ||
        turnStateRef.current === "AI_SPEAKING" ||
        (typeof window !== "undefined" && window.speechSynthesis?.speaking)
      ) {
        return;
      }
      // Discard recordings shorter than 0.3s
      if (durationMs < VAD_MIN_DURATION_MS) {
        return;
      }
      // Discard if peak volume never crossed speech threshold (prevent empty silence hallucinations)
      if (!hadSpeech && peakVolume < VAD_SPEECH_THRESHOLD) {
        return;
      }
      if (!chunks || chunks.length === 0) {
        return;
      }

      const blob = new Blob(chunks, { type: mimeType });
      if (blob.size < 400) {
        return;
      }

      dispatchToGroqWhisper(blob, token);
    },
    [dispatchToGroqWhisper]
  );

  // 3. Start a fresh MediaRecorder instance for each utterance with isolated session object & 28kbps low overhead
  const startFreshRecording = useCallback(() => {
    if (
      !streamRef.current ||
      !micEnabledRef.current ||
      !desiredListeningRef.current ||
      isPlayingQuestionRef.current ||
      turnStateRef.current === "AI_SPEAKING" ||
      (typeof window !== "undefined" && window.speechSynthesis?.speaking)
    ) {
      return;
    }

    const audioTracks = streamRef.current.getAudioTracks();
    if (!audioTracks.length) return;

    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }

      const audioStream = new MediaStream([audioTracks[0]]);
      let mimeType = "audio/webm";
      if (typeof MediaRecorder !== "undefined") {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
          mimeType = "audio/webm";
        } else if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) {
          mimeType = "audio/ogg;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
          mimeType = "audio/mp4";
        }
      }

      // Isolated closure session object tagged with current question token
      const currentToken = currentQuestionTokenRef.current;
      const sessionRecord = {
        token: currentToken,
        chunks: [],
        startTime: Date.now(),
        hasSpoken: false,
        peakVolume: 0,
      };
      activeVadSessionRef.current = sessionRecord;
      utteranceStartTimeRef.current = sessionRecord.startTime;
      hasSpokenInUtteranceRef.current = false;
      lastSpeechTimeRef.current = null;
      peakVolumeInUtteranceRef.current = 0;

      let recorder;
      try {
        recorder = new MediaRecorder(audioStream, {
          mimeType,
          audioBitsPerSecond: 28000, // 28kbps low-overhead audio (mono 16kHz)
        });
      } catch {
        recorder = new MediaRecorder(audioStream, { mimeType });
      }

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          sessionRecord.chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        // Discard immediately if the user already submitted or moved to another question
        if (sessionRecord.token !== currentQuestionTokenRef.current) {
          return;
        }
        const duration = Date.now() - sessionRecord.startTime;
        handleFinalizedUtterance(
          sessionRecord.chunks,
          recorder.mimeType || mimeType,
          duration,
          sessionRecord.hasSpoken,
          sessionRecord.peakVolume,
          sessionRecord.token
        );
      };

      recorder.start(100);
      mediaRecorderRef.current = recorder;
    } catch (err) {
      console.warn("[VAD] Failed to start fresh MediaRecorder:", err);
    }
  }, [handleFinalizedUtterance]);

  // 4. Web Audio API AnalyserNode initialization
  const initAudioAnalyser = useCallback((stream) => {
    if (!stream) return null;
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks.length) return null;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;

      if (!audioContextRef.current || audioContextRef.current.state === "closed") {
        audioContextRef.current = new AudioContextClass();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      if (analyserNodeRef.current) {
        return analyserNodeRef.current;
      }

      const source = ctx.createMediaStreamSource(new MediaStream([audioTracks[0]]));
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.2;
      source.connect(analyser);
      analyserNodeRef.current = analyser;
      return analyser;
    } catch (err) {
      console.warn("[VAD] Audio analyser init error:", err);
      return null;
    }
  }, []);

  const stopVadLoop = useCallback(() => {
    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
  }, []);

  // 5. Silence-Based Chunking loop (VAD)
  const startVadLoop = useCallback(() => {
    stopVadLoop();

    const checkVad = () => {
      if (
        !desiredListeningRef.current ||
        !micEnabledRef.current ||
        isPlayingQuestionRef.current ||
        turnStateRef.current === "AI_SPEAKING" ||
        (typeof window !== "undefined" && window.speechSynthesis?.speaking)
      ) {
        return;
      }

      if (!analyserNodeRef.current && streamRef.current) {
        initAudioAnalyser(streamRef.current);
      }

      const analyser = analyserNodeRef.current;
      if (!analyser) return;

      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteTimeDomainData(dataArray);

      let sumSquares = 0;
      for (let i = 0; i < bufferLength; i++) {
        const norm = (dataArray[i] - 128) / 128;
        sumSquares += norm * norm;
      }
      const rms = Math.sqrt(sumSquares / bufferLength);
      const now = Date.now();

      const currentSession = activeVadSessionRef.current;
      if (currentSession) {
        if (rms > currentSession.peakVolume) {
          currentSession.peakVolume = rms;
        }

        if (rms >= VAD_SPEECH_THRESHOLD) {
          currentSession.hasSpoken = true;
          hasSpokenInUtteranceRef.current = true;
          lastSpeechTimeRef.current = now;
        } else if (currentSession.hasSpoken && lastSpeechTimeRef.current) {
          const silenceDuration = now - lastSpeechTimeRef.current;
          if (silenceDuration >= VAD_SILENCE_DURATION_MS) {
            // Pause detected (~600ms - 750ms). Stop recorder to finalize container header & dispatch
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
              try {
                mediaRecorderRef.current.stop();
              } catch {}
            }
            // Immediately start fresh recording instance for next speech
            startFreshRecording();
          }
        } else if (
          currentSession.startTime &&
          now - currentSession.startTime > VAD_MAX_DURATION_MS &&
          currentSession.hasSpoken
        ) {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
            try {
              mediaRecorderRef.current.stop();
            } catch {}
          }
          startFreshRecording();
        }
      }
    };

    vadIntervalRef.current = setInterval(checkVad, 50);
  }, [stopVadLoop, initAudioAnalyser, startFreshRecording]);

  const startListening = useCallback(() => {
    // If the candidate has explicitly muted their microphone, respect their mute state
    if (!micEnabledRef.current) {
      updateTurnState("MUTED");
      return;
    }

    // Strict Turn-Taking: Do NOT start listening if AI is speaking or audio hardware is active
    if (
      isPlayingQuestionRef.current ||
      turnStateRef.current === "AI_SPEAKING" ||
      (ttsAudioElRef.current && !ttsAudioElRef.current.paused) ||
      (typeof window !== "undefined" && window.speechSynthesis?.speaking)
    ) {
      return;
    }

    desiredListeningRef.current = true;
    setListening(true);
    updateTurnState("USER_LISTENING");

    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      const liveTracks = audioTracks.filter((t) => t.readyState === "live");
      if (liveTracks.length > 0) {
        liveTracks.forEach((track) => {
          track.enabled = true;
        });
        setMicReady(true);
        setMicError("");
      } else {
        setMicReady(false);
        setMicError("Microphone track ended or disconnected.");
      }
      initAudioAnalyser(streamRef.current);
    }

    // Start Live Real-time Speech Recognition
    if (recognitionRef.current) {
      try {
        if (!isRecognizingRef.current) {
          recognitionRef.current.start();
          isRecognizingRef.current = true;
        }
      } catch (err) {
        isRecognizingRef.current = true;
      }
    }

    startFreshRecording();
    startVadLoop();
  }, [initAudioAnalyser, startFreshRecording, startVadLoop, updateTurnState]);

  const stopListening = useCallback((isExplicitMute = false) => {
    desiredListeningRef.current = false;
    setListening(false);
    stopVadLoop();

    // Disable hardware audio tracks if candidate muted or AI is speaking
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
    }

    // Stop Live Real-time Speech Recognition cleanly
    if (recognitionRef.current && isRecognizingRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      isRecognizingRef.current = false;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
  }, [stopVadLoop]);

  // Revoke cached Groq TTS Blob URLs & tear down persistent Audio element on unmount
  useEffect(() => {
    const cacheMap = ttsAudioCacheRef.current;
    const pendingMap = ttsPendingFetchesRef.current;
    return () => {
      ttsPlaybackIdRef.current += 1;
      if (ttsSafetyTimeoutRef.current) {
        clearTimeout(ttsSafetyTimeoutRef.current);
        ttsSafetyTimeoutRef.current = null;
      }
      if (echoFadeTimeoutRef.current) {
        clearTimeout(echoFadeTimeoutRef.current);
        echoFadeTimeoutRef.current = null;
      }
      try {
        ttsAbortControllerRef.current?.abort();
        ttsAbortControllerRef.current = null;
      } catch {}
      if (ttsAudioElRef.current) {
        try {
          ttsAudioElRef.current.pause();
          ttsAudioElRef.current.onended = null;
          ttsAudioElRef.current.onerror = null;
          ttsAudioElRef.current.onplaying = null;
          ttsAudioElRef.current.removeAttribute("src");
          ttsAudioElRef.current.load?.();
        } catch {}
        ttsAudioElRef.current = null;
      }
      for (const blobUrl of cacheMap.values()) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
      }
      cacheMap.clear();
      pendingMap.clear();
    };
  }, []);

  const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";

  const getOrCreateTtsAudioEl = useCallback(() => {
    if (typeof window === "undefined" || typeof Audio === "undefined") return null;
    if (!ttsAudioElRef.current) {
      const el = new Audio();
      el.preload = "auto";
      el.playsInline = true;
      el.setAttribute?.("playsinline", "true");
      el.setAttribute?.("webkit-playsinline", "true");
      ttsAudioElRef.current = el;
    }
    return ttsAudioElRef.current;
  }, []);

  const fetchTtsAudioBlobUrl = useCallback(
    async (text, signal = null) => {
      const key = normalizeSpeechCacheKey(text);
      if (!key || typeof window === "undefined") {
        return { blobUrl: null, errorMessage: "No question text available to read aloud." };
      }
      if (ttsAudioCacheRef.current.has(key)) {
        return { blobUrl: ttsAudioCacheRef.current.get(key), errorMessage: null };
      }
      if (ttsPendingFetchesRef.current.has(key)) {
        return ttsPendingFetchesRef.current.get(key);
      }

      const reqPromise = (async () => {
        const result = await requestQuestionTtsAudio({
          apiUrl: API_URL,
          text: key,
          headers: buildInterviewHeaders(false).headers,
          session: activeSessionRef.current,
          signal,
        });

        if (result.ok && result.blob) {
          const blobUrl = URL.createObjectURL(result.blob);
          ttsAudioCacheRef.current.set(key, blobUrl);
          return { blobUrl, errorMessage: null };
        }
        return {
          blobUrl: null,
          status: result.status,
          errorMessage:
            result.message || "Unable to generate question audio right now. Tap 'Listen to Question' to retry.",
        };
      })().finally(() => {
        ttsPendingFetchesRef.current.delete(key);
      });

      ttsPendingFetchesRef.current.set(key, reqPromise);
      return reqPromise;
    },
    [buildInterviewHeaders]
  );

  /**
   * Synchronously unlocks mobile browser HTMLAudioElement + Web Audio
   * inside a user tap/click handler BEFORE any async await/fetch boundary.
   * Essential for iOS Safari & Android Chrome playback policies.
   */
  const unlockSpeechAndAudio = useCallback(
    (primeSilentAudio = true) => {
      if (typeof window === "undefined") return;

      // 1. Unlock Web Audio API output routing
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          if (!ttsUnlockAudioCtxRef.current || ttsUnlockAudioCtxRef.current.state === "closed") {
            ttsUnlockAudioCtxRef.current = new AudioCtx();
          }
          const ctx = ttsUnlockAudioCtxRef.current;
          if (ctx.state === "suspended") {
            ctx.resume().catch(() => {});
          }
          const silentBuf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = silentBuf;
          src.connect(ctx.destination);
          src.start(0);
        }
      } catch {}

      // 2. Permanently unlock persistent HTMLAudioElement inside user tap (survives async awaits on iOS/Android)
      if (primeSilentAudio && !ttsAudioUnlockedRef.current && !isPlayingQuestionRef.current) {
        try {
          const el = getOrCreateTtsAudioEl();
          if (el) {
            el.volume = 1.0;
            el.src = SILENT_WAV_DATA_URI;
            const p = el.play();
            if (p && typeof p.then === "function") {
              p.then(() => {
                ttsAudioUnlockedRef.current = true;
              }).catch(() => {});
            } else {
              ttsAudioUnlockedRef.current = true;
            }
          }
        } catch {}
      }
    },
    [getOrCreateTtsAudioEl]
  );

  // Question Audio Playback (Groq Orpheus WAV via unlocked HTMLAudioElement)
  const clearAllTtsTimers = useCallback(() => {
    if (ttsSafetyTimeoutRef.current) {
      clearTimeout(ttsSafetyTimeoutRef.current);
      ttsSafetyTimeoutRef.current = null;
    }
    if (echoFadeTimeoutRef.current) {
      clearTimeout(echoFadeTimeoutRef.current);
      echoFadeTimeoutRef.current = null;
    }
  }, []);

  const restoreMicOrMuteAfterTts = useCallback(
    (withEchoDelay = false) => {
      if (textOnlyModeRef.current) {
        updateTurnState("USER_LISTENING");
        return;
      }
      if (!micEnabledRef.current) {
        updateTurnState("MUTED");
        return;
      }
      if (activeTab !== "interview" || isInterviewPaused) {
        updateTurnState("MUTED");
        return;
      }

      const activateListening = () => {
        setInterimTranscript("");
        if (micEnabledRef.current && activeTab === "interview" && !isInterviewPaused && !isPlayingQuestionRef.current) {
          updateTurnState("USER_LISTENING");
          startListening();
        } else if (!micEnabledRef.current) {
          updateTurnState("MUTED");
        }
      };

      if (withEchoDelay) {
        echoFadeTimeoutRef.current = setTimeout(activateListening, 550);
      } else {
        activateListening();
      }
    },
    [activeTab, isInterviewPaused, startListening, updateTurnState]
  );

  const stopQuestionAudio = useCallback(
    (resumeListeningIfActive = true) => {
      ttsPlaybackIdRef.current += 1;
      clearAllTtsTimers();

      try {
        ttsAbortControllerRef.current?.abort();
        ttsAbortControllerRef.current = null;
      } catch {}

      if (ttsAudioElRef.current) {
        try {
          ttsAudioElRef.current.onended = null;
          ttsAudioElRef.current.onerror = null;
          ttsAudioElRef.current.onplaying = null;
          ttsAudioElRef.current.pause();
          ttsAudioElRef.current.currentTime = 0;
        } catch {}
      }

      setTtsPlaybackStatus("idle");

      if (resumeListeningIfActive) {
        restoreMicOrMuteAfterTts(true);
      } else {
        updateTurnState(textOnlyModeRef.current || micEnabledRef.current ? "USER_LISTENING" : "MUTED");
      }
    },
    [clearAllTtsTimers, restoreMicOrMuteAfterTts, setTtsPlaybackStatus, updateTurnState]
  );

  const pauseQuestionAudio = useCallback(() => {
    if (ttsStatusRef.current !== "playing") return;
    ttsPlaybackIdRef.current += 1;
    clearAllTtsTimers();

    if (ttsAudioElRef.current) {
      try {
        ttsAudioElRef.current.onended = null;
        ttsAudioElRef.current.onerror = null;
        ttsAudioElRef.current.onplaying = null;
        ttsAudioElRef.current.pause();
      } catch {}
    }

    setTtsPlaybackStatus("paused");
    restoreMicOrMuteAfterTts(false);
  }, [clearAllTtsTimers, restoreMicOrMuteAfterTts, setTtsPlaybackStatus]);

  const toggleMic = useCallback(() => {
    setMicEnabled((prev) => {
      const next = !prev;
      micEnabledRef.current = next;

      // 1. Direct hardware audio tracks sync on active MediaStream (only if not AI speaking)
      if (streamRef.current) {
        const audioTracks = streamRef.current.getAudioTracks();
        audioTracks.forEach((track) => {
          track.enabled = next && !isPlayingQuestionRef.current && turnStateRef.current !== "AI_SPEAKING";
        });
      }

      // 2. Control speech recognition & recording cleanly
      if (next) {
        if (isPlayingQuestionRef.current || turnStateRef.current === "AI_SPEAKING") {
          updateTurnState("AI_SPEAKING");
        } else {
          updateTurnState("USER_LISTENING");
          startListening();
        }
      } else {
        updateTurnState("MUTED");
        stopListening(true);
        trackTextModeSelected("mic_muted");
      }

      return next;
    });
  }, [startListening, stopListening, trackTextModeSelected, updateTurnState]);

  const playQuestionAudio = useCallback(async () => {
    const currentStatus = ttsStatusRef.current;

    // 1. Prevent duplicate network requests while loading
    if (currentStatus === "loading") {
      return;
    }

    // 2. Pause active playback cleanly (preserving currentTime for resume)
    if (currentStatus === "playing") {
      pauseQuestionAudio();
      return;
    }

    const text = extractQuestionSpeechText(currentQuestionRef.current || currentQuestion);
    if (!text) return;

    const audioEl = getOrCreateTtsAudioEl();
    if (!audioEl) {
      setTtsBlockedNotice("Audio playback is not supported in this browser.");
      return;
    }

    const cacheKey = normalizeSpeechCacheKey(text);
    const cachedAudioUrl = ttsAudioCacheRef.current.get(cacheKey) || null;

    const attachPlaybackHandlers = (playbackId, isResuming = false) => {
      let endedOrHandled = false;

      audioEl.onplaying = () => {
        if (playbackId !== ttsPlaybackIdRef.current) return;
        ttsAudioUnlockedRef.current = true;
        setTtsBlockedNotice("");
        setTtsPlaybackStatus("playing");
        updateTurnState("AI_SPEAKING");
        if (streamRef.current) {
          streamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = false;
          });
        }
        stopListening(false);
        setInterimTranscript("");
      };

      audioEl.onended = () => {
        if (endedOrHandled || playbackId !== ttsPlaybackIdRef.current) return;
        endedOrHandled = true;
        clearAllTtsTimers();
        setTtsPlaybackStatus("ended");
        restoreMicOrMuteAfterTts(true);
      };

      audioEl.onerror = () => {
        if (endedOrHandled || playbackId !== ttsPlaybackIdRef.current) return;
        endedOrHandled = true;
        clearAllTtsTimers();
        setTtsPlaybackStatus("idle");
        setTtsBlockedNotice("Unable to play question audio on this device. Tap 'Listen to Question' to retry.");
        restoreMicOrMuteAfterTts(false);
      };

      const wordCount = text.split(/\s+/).filter(Boolean).length;
      const safetyLimitMs = Math.max(10000, Math.min(45000, wordCount * 500 + 8000));
      ttsSafetyTimeoutRef.current = setTimeout(() => {
        if (!endedOrHandled && playbackId === ttsPlaybackIdRef.current) {
          endedOrHandled = true;
          try {
            audioEl.pause();
            audioEl.currentTime = 0;
          } catch {}
          setTtsPlaybackStatus("ended");
          restoreMicOrMuteAfterTts(true);
        }
      }, safetyLimitMs);

      if (isResuming) {
        updateTurnState("AI_SPEAKING");
        if (streamRef.current) {
          streamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = false;
          });
        }
        stopListening(false);
        setInterimTranscript("");
      }
    };

    // 3. Resume paused audio from where it left off
    if (currentStatus === "paused" && audioEl.src && audioEl.src !== SILENT_WAV_DATA_URI) {
      unlockSpeechAndAudio(false);
      setTtsBlockedNotice("");
      ttsPlaybackIdRef.current += 1;
      const playbackId = ttsPlaybackIdRef.current;
      clearAllTtsTimers();
      attachPlaybackHandlers(playbackId, true);

      try {
        setTtsPlaybackStatus("playing");
        await audioEl.play();
        ttsAudioUnlockedRef.current = true;
        return;
      } catch (resumeErr) {
        if (playbackId !== ttsPlaybackIdRef.current) return;
        clearAllTtsTimers();
        setTtsPlaybackStatus("paused");
        setTtsBlockedNotice("Tap 'Resume Audio' to continue playing the question.");
        restoreMicOrMuteAfterTts(false);
        return;
      }
    }

    // 4. Generate (or retrieve cached) Groq TTS WAV audio and play from start
    unlockSpeechAndAudio(!cachedAudioUrl);
    setTtsBlockedNotice("");

    ttsPlaybackIdRef.current += 1;
    const playbackId = ttsPlaybackIdRef.current;
    clearAllTtsTimers();

    try {
      ttsAbortControllerRef.current?.abort();
    } catch {}
    const abortController = new AbortController();
    ttsAbortControllerRef.current = abortController;

    let audioUrl = cachedAudioUrl;
    if (!audioUrl) {
      setTtsPlaybackStatus("loading");
      const result = await fetchTtsAudioBlobUrl(text, abortController.signal);
      if (playbackId !== ttsPlaybackIdRef.current) return;

      if (!result?.blobUrl) {
        setTtsPlaybackStatus("idle");
        setTtsBlockedNotice(
          result?.errorMessage || "Unable to generate question audio right now. Tap 'Listen to Question' to retry."
        );
        return;
      }
      audioUrl = result.blobUrl;
    }

    if (playbackId !== ttsPlaybackIdRef.current) return;

    // Pause mic & STT before playing to avoid speaker-to-mic acoustic feedback
    updateTurnState("AI_SPEAKING");
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
    }
    stopListening(false);
    setInterimTranscript("");

    try {
      audioEl.pause();
    } catch {}

    audioEl.volume = 1.0;
    audioEl.playbackRate = 1.0;
    audioEl.src = audioUrl;
    try {
      audioEl.currentTime = 0;
    } catch {}

    attachPlaybackHandlers(playbackId, false);

    try {
      setTtsPlaybackStatus("playing");
      await audioEl.play();
      ttsAudioUnlockedRef.current = true;
    } catch (playErr) {
      if (playbackId !== ttsPlaybackIdRef.current) return;
      clearAllTtsTimers();
      setTtsPlaybackStatus("idle");
      console.warn("[TTS] HTMLAudio play() blocked/failed:", playErr?.name || playErr?.message);
      setTtsBlockedNotice("Tap 'Listen to Question' to play the question audio.");
      restoreMicOrMuteAfterTts(false);
    }
  }, [
    currentQuestion,
    clearAllTtsTimers,
    fetchTtsAudioBlobUrl,
    getOrCreateTtsAudioEl,
    pauseQuestionAudio,
    restoreMicOrMuteAfterTts,
    setTtsPlaybackStatus,
    stopListening,
    unlockSpeechAndAudio,
    updateTurnState,
  ]);

  playQuestionAudioRef.current = playQuestionAudio;
  stopQuestionAudioRef.current = stopQuestionAudio;

  // Pause/recover TTS cleanly when mobile tab/screen goes inactive or returns active
  useEffect(() => {
    const handleVisibility = () => {
      if (activeTab !== "interview") return;
      if (document.hidden) {
        if (ttsStatusRef.current === "playing" || ttsStatusRef.current === "loading") {
          stopQuestionAudioRef.current?.(false);
          setTtsBlockedNotice("Question audio stopped while tab was inactive. Tap 'Listen to Question' to play again.");
        }
      } else if (
        !isPlayingQuestionRef.current &&
        turnStateRef.current === "AI_SPEAKING" &&
        micEnabledRef.current &&
        !isInterviewPaused
      ) {
        updateTurnState("USER_LISTENING");
        startListening();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [activeTab, isInterviewPaused, startListening, updateTurnState]);

  // Stop previous question audio when moving to another question, pausing, or leaving interview (no autoplay)
  useEffect(() => {
    stopQuestionAudioRef.current?.(false);
    setTtsBlockedNotice("");
  }, [currentQuestion?.id, currentQuestion?.questionText, activeTab, isInterviewPaused]);

  // Guarantee Live Spoken Response is completely reset whenever current question changes
  useEffect(() => {
    if (!currentQuestion?.id) return;
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
  }, [currentQuestion?.id]);

  /* =========================================================
     SPEECH-TO-TEXT (WEB SPEECH API) - PERSISTENT ENGINE
  ========================================================= */
  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      console.log("[STT] Speech recognition active.");
      isRecognizingRef.current = true;
      setListening(true);
    };

    recognition.onresult = (event) => {
      // Discard any audio if mic is explicitly muted, listening is turned off, AI is speaking, or speech synthesis is active
      if (
        !micEnabledRef.current ||
        !desiredListeningRef.current ||
        isPlayingQuestionRef.current ||
        turnStateRef.current === "AI_SPEAKING" ||
        (ttsAudioElRef.current && !ttsAudioElRef.current.paused && !ttsAudioElRef.current.ended) ||
        (typeof window !== "undefined" && window.speechSynthesis?.speaking)
      ) {
        return;
      }

      let currentFinal = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const item = event.results[i];
        const text = item[0]?.transcript || "";
        if (item.isFinal) {
          currentFinal += text + " ";
        } else {
          interim += text;
        }
      }

      const activeQText = currentQuestionRef.current?.questionText || currentQuestionRef.current?.question || "";

      // Echo blocker: discard any interim transcript that echoes the question
      if (interim) {
        if (isQuestionEcho(interim, activeQText)) {
          if (import.meta.env.DEV) {
            console.log("[STT Guard] Blocked question echo in interim transcript:", interim);
          }
          setInterimTranscript("");
          return;
        }
        setInterimTranscript(interim);
      } else {
        setInterimTranscript("");
      }

      if (currentFinal) {
        const cleaned = currentFinal.trim();
        if (cleaned) {
          // Echo blocker: discard any final transcript that echoes the question
          if (isQuestionEcho(cleaned, activeQText)) {
            if (import.meta.env.DEV) {
              console.log("[STT Guard] Blocked question echo in final transcript:", cleaned);
            }
            return;
          }

          setTranscript((prev) => {
            const existing = prev.trim();
            if (!existing) {
              finalTranscriptRef.current = cleaned;
              return cleaned;
            }
            if (existing.endsWith(cleaned) || existing.includes(cleaned)) {
              return prev;
            }
            const updated = `${existing} ${cleaned}`;
            finalTranscriptRef.current = updated;
            return updated;
          });
        }
      }
    };

    recognition.onerror = (event) => {
      console.warn("[STT] Speech recognition notice:", event.error);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        desiredListeningRef.current = false;
        micEnabledRef.current = false;
        setMicEnabled(false);
        setListening(false);
      }
    };

    recognition.onend = () => {
      console.log("[STT] Speech recognition loop ended. desiredListening =", desiredListeningRef.current);
      isRecognizingRef.current = false;

      // Automatically keep listening only if candidate is unmuted, AI is not speaking, and speech synthesis is not active
      if (
        desiredListeningRef.current &&
        micEnabledRef.current &&
        !isPlayingQuestionRef.current &&
        turnStateRef.current !== "AI_SPEAKING" &&
        !(ttsAudioElRef.current && !ttsAudioElRef.current.paused && !ttsAudioElRef.current.ended) &&
        !(typeof window !== "undefined" && window.speechSynthesis?.speaking)
      ) {
        try {
          recognition.start();
          isRecognizingRef.current = true;
        } catch {
          setTimeout(() => {
            if (
              desiredListeningRef.current &&
              micEnabledRef.current &&
              !isRecognizingRef.current &&
              !isPlayingQuestionRef.current &&
              turnStateRef.current !== "AI_SPEAKING" &&
              !(ttsAudioElRef.current && !ttsAudioElRef.current.paused && !ttsAudioElRef.current.ended) &&
              !(typeof window !== "undefined" && window.speechSynthesis?.speaking)
            ) {
              try {
                recognition.start();
                isRecognizingRef.current = true;
              } catch {}
            }
          }, 300);
        }
      } else {
        setListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      desiredListeningRef.current = false;
      micEnabledRef.current = false;
      isRecognizingRef.current = false;
      try {
        recognition.onend = null;
        recognition.abort();
      } catch {}
    };
  }, []);

  // Audio Context & VAD Cleanup on Unmount
  useEffect(() => {
    return () => {
      stopVadLoop();
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        try {
          audioContextRef.current.close();
        } catch {}
      }
    };
  }, [stopVadLoop]);

  const textOnlyModeRef = useRef(textOnlyMode);
  textOnlyModeRef.current = textOnlyMode;
  const selectedLevelRef = useRef(selectedLevel);
  selectedLevelRef.current = selectedLevel;

  const loadPersistedReport = useCallback(
    async (interviewIdOverride = null) => {
      let lookupId = interviewIdOverride || targetReportId;
      const alreadyMatchingCached =
        finalReportRef.current?.interview_id &&
        (!lookupId || finalReportRef.current.interview_id === lookupId);
      if (!alreadyMatchingCached) {
        setReportLoading(true);
      }
      setReportError(null);
      const headers = buildAuthHeaders();
      let fetchedPastList = [];

      try {
        const listRes = await fetch(`${API_URL}/api/interviews/reports`, { credentials: "include", headers });
        if (listRes.ok) {
          const listData = await listRes.json().catch(() => ({}));
          if (Array.isArray(listData.reports)) {
            fetchedPastList = listData.reports;
            setPastReports(listData.reports);
          }
        }
      } catch {}

      if (!lookupId && fetchedPastList.length > 0) {
        lookupId = fetchedPastList[0].interview_id;
      }

      if (lookupId && SESSION_REPORT_MEMORY_CACHE.has(lookupId)) {
        const memReport = SESSION_REPORT_MEMORY_CACHE.get(lookupId);
        if (!auth?.user?.id || !memReport?.owner_user_id || memReport.owner_user_id === auth.user.id) {
          setFinalReport(memReport);
          setReportStudio(SESSION_STUDIO_MEMORY_CACHE.get(lookupId) || { rewrites: {}, retries: {} });
          setReportLoading(false);
          return;
        }
      }

      if (lookupId && !String(lookupId).startsWith("local_")) {
        try {
          const res = await fetch(`${API_URL}/api/interviews/${encodeURIComponent(lookupId)}/report`, {
            credentials: "include",
            headers,
          });
          if (res.ok) {
            const data = await res.json();
            if (data.report) {
              SESSION_REPORT_MEMORY_CACHE.set(lookupId, data.report);
              if (data.studio) {
                SESSION_STUDIO_MEMORY_CACHE.set(lookupId, data.studio);
              }
              setFinalReport(data.report);
              setReportStudio(data.studio || { rewrites: {}, retries: {} });
              setReportLoading(false);
              return;
            }
          } else if (res.status === 401 || res.status === 403) {
            const errData = await res.json().catch(() => ({}));
            setFinalReport(null);
            setReportError(errData.message || "You do not have permission to access this interview report.");
            setReportLoading(false);
            return;
          }
        } catch (err) {
          console.warn("[InterviewRoom] Failed to load persisted report from API:", err);
        }
      }

      // Offline / E2E seed fallback if already present in sessionStorage (read-only)
      try {
        const cachedRaw = sessionStorage.getItem("prepspaces_last_interview_report");
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (!lookupId || cached?.interview_id === lookupId || String(lookupId).startsWith("local_")) {
            setFinalReport(cached);
            setReportLoading(false);
            return;
          }
        }
      } catch {}

      setFinalReport(null);
      setReportLoading(false);
    },
    [auth?.user?.id, buildAuthHeaders, targetReportId]
  );

  /* =========================================================
     SESSION INITIALIZATION & BACKEND STATE SYNC
  ========================================================= */
  const initLockRef = useRef({ key: "", ts: 0, promise: null });
  const initSeqRef = useRef(0);

  const initializeSession = useCallback(async (
    courseOverride = null,
    moduleOverride = null,
    levelOverride = null,
    extraMeta = null
  ) => {
    const hasExplicitOverride =
      courseOverride !== null || moduleOverride !== null || levelOverride !== null || extraMeta !== null;
    const curAuthToken = authRef.current?.token || getStoredToken() || "";
    const autoSig = `${location.pathname}${location.search}|auth:${Boolean(curAuthToken)}`;

    if (!hasExplicitOverride && initLockRef.current.key === autoSig) {
      if (initLockRef.current.promise) {
        return initLockRef.current.promise;
      }
      if (Date.now() - initLockRef.current.ts < 1500) {
        return;
      }
    }

    const mySeq = ++initSeqRef.current;
    const runPromise = (async () => {
    setSessionLoading(true);
    setGuestQuotaError("");
    try {
      const currentlyOnResults =
        window.location.pathname.startsWith("/interview/results") &&
        courseOverride === null &&
        moduleOverride === null &&
        levelOverride === null &&
        extraMeta === null;

      if (currentlyOnResults) {
        setActiveTab("report");
        const liveUrlId = new URLSearchParams(window.location.search).get("id") || targetReportId;
        if (
          finalReportRef.current?.interview_id &&
          (!liveUrlId || finalReportRef.current.interview_id === liveUrlId)
        ) {
          fetch(`${API_URL}/api/interviews/reports`, { credentials: "include", headers: buildAuthHeaders() })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (Array.isArray(d?.reports)) setPastReports(d.reports);
            })
            .catch(() => {});
          return;
        }
        await loadPersistedReport();
        return;
      }

      const currentPrefill = parseInterviewPrefillParams(location.search || "");
      const activeCourseId = courseOverride !== null ? courseOverride : selectedCourseRef.current;
      const activeCompanyId =
        extraMeta && extraMeta.companyId !== undefined
          ? extraMeta.companyId
          : activeCourseId === "company-specific"
          ? selectedCompanyRef.current
          : null;
      const activeModuleId = moduleOverride !== null ? moduleOverride : selectedModuleRef.current;
      const activeSubtopicId =
        extraMeta && extraMeta.subtopicId !== undefined ? extraMeta.subtopicId : selectedSubtopicRef.current;
      const activeRole =
        extraMeta && extraMeta.role !== undefined ? extraMeta.role : selectedRoleRef.current;
      const activeRound =
        extraMeta && extraMeta.interviewRound !== undefined ? extraMeta.interviewRound : selectedRoundRef.current;
      const activeDifficulty =
        extraMeta && extraMeta.difficulty !== undefined ? extraMeta.difficulty : selectedDifficultyRef.current;
      const activeExperience =
        extraMeta && extraMeta.experienceLevel !== undefined
          ? extraMeta.experienceLevel
          : levelOverride !== null
          ? normalizeExperienceLevel(levelOverride)
          : selectedExperienceRef.current;
      const activeLevel = levelOverride !== null ? levelOverride : toLegacyLevel(activeExperience);
      const { headers, authToken, guestUid } = buildInterviewHeaders(true);
      const isResumeGuestQuery = new URLSearchParams(location.search || "").get("resumeGuest") === "1";

      if (courseOverride !== null || moduleOverride !== null || levelOverride !== null || extraMeta !== null) {
        const oldId = localStorage.getItem("prepwise_interview_session_id");
        localStorage.removeItem("prepwise_interview_session_id");
        if (oldId) {
          try {
            sessionStorage.removeItem(`prepspaces_q1_preview_${oldId}`);
            sessionStorage.removeItem(`prepspaces_interview_start_${oldId}`);
          } catch {}
        }
        answersRef.current = [];
      }

      let activeSession = null;
      let resumedFromAuth = false;

      // Check if an authenticated user just returned from Google/Email Sign-In after Q1 guest trial
      const pendingGuest = authToken ? getPendingGuestInterview() : null;
      if (authToken && pendingGuest?.sessionId && courseOverride === null && moduleOverride === null && levelOverride === null && extraMeta === null) {
        try {
          if (!String(pendingGuest.sessionId).startsWith("local_")) {
            let mergedSession = pendingGuest.merged ? pendingGuest.session : null;
            if (!mergedSession) {
              const mergeGuestToken = pendingGuest.guestToken || getGuestSessionToken(pendingGuest.sessionId);
              const mergeRes = await fetch(`${API_URL}/api/interviews/merge-guest`, {
                method: "POST",
                credentials: "include",
                headers: {
                  ...headers,
                  ...(mergeGuestToken ? { "x-guest-session-token": mergeGuestToken } : {}),
                },
                body: JSON.stringify({
                  sessionId: pendingGuest.sessionId,
                  guestId: pendingGuest.guestId || guestUid,
                  guestToken: mergeGuestToken || undefined,
                  clientAnswers: pendingGuest.answers || [],
                  targetMaxQuestions:
                    pendingGuest.targetMaxQuestions ||
                    pendingGuest.session?.maxQuestions ||
                    DEFAULT_SESSION_QUESTIONS,
                }),
              });
              if (mergeRes.ok) {
                const mergeData = await mergeRes.json();
                mergedSession = mergeData.session || null;
              }
            }
            if (mergedSession) {
              const ansList =
                Array.isArray(mergedSession.answers) && mergedSession.answers.length > 0
                  ? mergedSession.answers
                  : pendingGuest.answers || [];
              activeSession = normalizeClientSessionWithBlueprint(
                {
                  ...mergedSession,
                  status: "ACTIVE",
                  answers: ansList,
                  currentQuestionIndex: Math.max(1, ansList.length),
                  maxQuestions: mergedSession.maxQuestions || pendingGuest.targetMaxQuestions || DEFAULT_SESSION_QUESTIONS,
                  startedAt: mergedSession.startedAt || Date.now(),
                },
                activeExperience,
                pendingGuest.session?.questions
              );
            }
          } else if (pendingGuest.session && (isResumeGuestQuery || pendingGuest.sessionId)) {
            const ansList = pendingGuest.answers || [];
            activeSession = {
              ...pendingGuest.session,
              status: "ACTIVE",
              answers: ansList,
              currentQuestionIndex: Math.max(1, ansList.length),
              maxQuestions: pendingGuest.targetMaxQuestions || DEFAULT_SESSION_QUESTIONS,
              timerDurationSeconds: DEFAULT_SESSION_DURATION_SECONDS,
              startedAt: Date.now(),
            };
          }
          if (activeSession) {
            resumedFromAuth = true;
            localStorage.setItem("prepwise_interview_session_id", activeSession.id);
            clearPendingGuestInterview();
            setGuestGateFeedback(null);
          }
        } catch (mergeErr) {
          console.warn("[InterviewRoom] Pending guest merge resume fallback:", mergeErr);
        }
      }

      // Check existing session from localStorage
      const cachedId = localStorage.getItem("prepwise_interview_session_id");
      setResumableSession(null);
      if (!activeSession && cachedId && courseOverride === null && moduleOverride === null && levelOverride === null && extraMeta === null) {
        try {
          const res = await fetch(`${API_URL}/api/interviews/${cachedId}`, {
            method: "GET",
            credentials: "include",
            headers,
          });
          if (res.ok) {
            const data = await res.json();
            const sess = data.session;
            let hasQ1Preview = false;
            try {
              hasQ1Preview = Boolean(sess?.id && sessionStorage.getItem(`prepspaces_q1_preview_${sess.id}`));
            } catch {}

            if (sess) {
              const normalizedSess = normalizeClientSessionWithBlueprint(sess, selectedExperienceRef.current);
              const targetLevelTotal = normalizedSess.levelTotalQuestions;
              const targetMax = normalizedSess.maxQuestions;
              if ((normalizedSess.currentQuestionIndex || 0) >= targetMax && !(normalizedSess.sprintMode && !normalizedSess.extended && targetLevelTotal > targetMax)) {
                normalizedSess.status = "COMPLETED";
              }

              if (!authToken && normalizedSess.status === "ACTIVE" && ((normalizedSess.answers && normalizedSess.answers.length >= 1) || hasQ1Preview)) {
                activeSession = normalizedSess;
              } else if (authToken && (isResumeGuestQuery || hasQ1Preview) && (normalizedSess.status === "ACTIVE" || normalizedSess.status === "PREFLIGHT")) {
                activeSession = { ...normalizedSess, status: "ACTIVE" };
                resumedFromAuth = true;
              } else if (
                normalizedSess.status === "ACTIVE" &&
                Array.isArray(normalizedSess.answers) &&
                normalizedSess.answers.length > 0 &&
                (normalizedSess.currentQuestionIndex || 0) < targetMax
              ) {
                setResumableSession(normalizedSess);
                localStorage.removeItem("prepwise_interview_session_id");
              } else {
                localStorage.removeItem("prepwise_interview_session_id");
              }
            }
          }
        } catch (e) {
          console.warn("Could not resume previous session:", e);
        }
      }

      if (!activeSession) {
        const course = getCourseById(activeCourseId, activeCompanyId);
        const moduleObj = getModuleById(activeCourseId, activeModuleId, activeCompanyId);
        const candidateUid = guestUid;
        const resolvedRoleString =
          activeRole ||
          (activeModuleId === "all" ? `${course.title} Mock` : `${course.title} - ${moduleObj.title}`);

        // Try creating new Interview Session via backend
        try {
          const res = await fetch(`${API_URL}/api/interviews`, {
            method: "POST",
            credentials: "include",
            headers,
            body: JSON.stringify({
              role: resolvedRoleString,
              categoryId: activeCourseId,
              courseId: activeCourseId,
              courseTitle: course.title,
              courseDescription: course.description,
              companyId: activeCourseId === "company-specific" ? activeCompanyId : undefined,
              moduleId: activeModuleId,
              subtopicId: activeSubtopicId && activeSubtopicId !== "all" ? activeSubtopicId : undefined,
              level: activeLevel,
              experienceLevel: activeExperience,
              sprintMode: true,
              difficulty: activeDifficulty && activeDifficulty !== "adaptive" ? activeDifficulty : undefined,
              interviewRound: activeRound && activeRound !== "all" ? activeRound : undefined,
              maxQuestions: DEFAULT_SESSION_QUESTIONS,
              durationSeconds: DEFAULT_SESSION_DURATION_SECONDS,
              candidateId: String(candidateUid),
              guestMode: authToken ? undefined : "trial",
              focusQuestion: currentPrefill.promptFocusQuestion || undefined,
              usePersonalization:
                extraMeta?.usePersonalization !== undefined
                  ? Boolean(extraMeta.usePersonalization)
                  : Boolean(personalizationActiveRef.current),
            }),
          });
            if (res.status === 429) {
            if (mySeq !== initSeqRef.current) return;
            const quotaData = await res.json().catch(() => ({}));
            setGuestQuotaError(
              quotaData.message ||
                "Guest free-trial limit reached on this device or network. Sign in with Google for unlimited practice."
            );
            setSession(null);
            setCurrentQuestion(null);
            setActiveTab("preflight");
            return;
          }
          if (res.ok) {
            const data = await res.json();
            if (data.session) {
              if (data.guestToken && data.session?.id) {
                saveGuestSessionToken(data.session.id, data.guestToken);
              }
              activeSession = normalizeClientSessionWithBlueprint(data.session, activeExperience);
            }
          }
        } catch (e) {
          console.warn("[InterviewRoom] Backend offline, allocating from question bank:", e);
        }

        if (!activeSession) {
          activeSession = createLocalMockSession(
            activeCourseId,
            activeModuleId,
            DEFAULT_SESSION_QUESTIONS,
            activeLevel,
            currentPrefill.promptFocusQuestion || "",
            {
              companyId: activeCompanyId,
              subtopicId: activeSubtopicId,
              role: resolvedRoleString,
              difficulty: activeDifficulty,
              interviewRound: activeRound,
              experienceLevel: activeExperience,
            }
          );
        }
        localStorage.setItem("prepwise_interview_session_id", activeSession.id);
      }

      if (!Array.isArray(activeSession.questions) || activeSession.questions.length === 0) {
        const allocatedFallback = allocateInterviewQuestions({
          count: MAX_QUESTIONS,
          courseId: activeSession.courseId || activeCourseId,
          companyId: activeSession.companyId || activeCompanyId,
          moduleId: activeSession.moduleId || activeModuleId,
          subtopicId: activeSession.subtopicId || activeSubtopicId,
        });
        activeSession.questions = allocatedFallback.length > 0 ? allocatedFallback : [FALLBACK_AI_QUESTION];
      }

      if (mySeq !== initSeqRef.current) return;

      setSession(activeSession);
      answersRef.current = activeSession.answers || [];
      const qIndex = activeSession.currentQuestionIndex || 0;
      const q =
        activeSession.activeFollowUp ||
        (activeSession.questions && activeSession.questions[qIndex]) ||
        activeSession.questions?.[0] ||
        FALLBACK_AI_QUESTION;
      setCurrentQuestion(q);

      try {
        sessionStorage.removeItem("prepspaces_last_interview_report");
      } catch {}

      let savedPreview = null;
      if (activeSession?.id) {
        try {
          const rawPreview = sessionStorage.getItem(`prepspaces_q1_preview_${activeSession.id}`);
          if (rawPreview) savedPreview = JSON.parse(rawPreview);
        } catch {}
      }

      if (activeSession.status === "ACTIVE") {
        if (!authToken && (savedPreview || (activeSession.answers && activeSession.answers.length >= 1) || activeSession.guestAuthRequired)) {
          if (savedPreview?.previewData) {
            setQ1PreviewData(savedPreview.previewData);
          } else {
            const firstAns = activeSession.answers?.[0] || getPendingGuestInterview()?.q1Feedback || {};
            const q1Obj = activeSession.questions?.[0] || q;
            setQ1PreviewData({
              questionNumber: 1,
              questionText: firstAns.questionText || q1Obj.questionText || q1Obj.question,
              category: firstAns.questionType || q1Obj.questionType || "technical",
              candidateAnswer: firstAns.candidateTranscript || firstAns.transcript || "",
              sessionId: activeSession.id,
              evaluation: {
                rating_0_4: firstAns.rating_0_4 ?? 0,
                score_100: firstAns.score_100 ?? 0,
                rating_label: firstAns.rating_label || "Evaluated",
                is_question_echo: Boolean(firstAns.is_question_echo),
                answer_status: firstAns.answerStatus || "evaluated",
                evaluation_reasoning: firstAns.feedback || "",
                strengths: firstAns.strengths || [],
                missing_concepts: firstAns.missedPoints || [],
                improvement_suggestions: firstAns.improvements || [],
                reference_answer: firstAns.reference_answer || q1Obj.context || "",
              },
            });
          }
          setActiveTab("q1_preview");
          stopListening(false);
          return;
        }

        if (savedPreview?.pausedAt && activeSession?.id) {
          const startKey = `prepspaces_interview_start_${activeSession.id}`;
          const prevStart = Number(sessionStorage.getItem(startKey)) || activeSession.startedAt || Date.now();
          const adjustedStart = prevStart + Math.max(0, Date.now() - savedPreview.pausedAt);
          sessionStorage.setItem(startKey, String(adjustedStart));
          sessionStorage.removeItem(`prepspaces_q1_preview_${activeSession.id}`);
          setQ1PreviewData(null);
        }

        if (resumedFromAuth) {
          setQ1PreviewData(null);
        }

        if (activeSession.sprintMilestoneReached && !activeSession.extended && (activeSession.levelTotalQuestions || 0) > (activeSession.maxQuestions || DEFAULT_SESSION_QUESTIONS)) {
          stopListening(false);
          setActiveTab("milestone");
          return;
        }

        initQuestionDeadline(
          activeSession.id,
          qIndex,
          q?.id || qIndex,
          q?.questionExpiresAt || activeSession.questionExpiresAt
        );
        setActiveTab("interview");
        if (!textOnlyModeRef.current && micEnabledRef.current) {
          updateTurnState("USER_LISTENING");
          startListening();
        } else {
          updateTurnState(textOnlyModeRef.current ? "USER_LISTENING" : "MUTED");
          stopListening(false);
        }
      } else if (activeSession.status === "COMPLETED" && activeSession.report) {
        setFinalReport(activeSession.report);
        setActiveTab("report");
      } else {
        setActiveTab("preflight");
      }
    } catch (err) {
      if (mySeq !== initSeqRef.current) return;
      console.error("Failed to initialize interview session:", err);
      const currentPrefill = parseInterviewPrefillParams(location.search || "");
      const fallback = createLocalMockSession(
        selectedCourseRef.current,
        selectedModuleRef.current,
        DEFAULT_SESSION_QUESTIONS,
        selectedLevelRef.current,
        currentPrefill.promptFocusQuestion || "",
        {
          companyId: selectedCourseRef.current === "company-specific" ? selectedCompanyRef.current : null,
          subtopicId: selectedSubtopicRef.current,
          role: selectedRoleRef.current,
          difficulty: selectedDifficultyRef.current,
          interviewRound: selectedRoundRef.current,
          experienceLevel: selectedExperienceRef.current,
        }
      );
      setSession(fallback);
      setCurrentQuestion(fallback.questions[0]);
      setActiveTab("preflight");
    } finally {
      if (mySeq === initSeqRef.current) {
        setSessionLoading(false);
      }
    }
    })();

    if (!hasExplicitOverride) {
      initLockRef.current = { key: autoSig, ts: Date.now(), promise: runPromise };
    }
    try {
      return await runPromise;
    } finally {
      if (initLockRef.current.promise === runPromise) {
        initLockRef.current.promise = null;
      }
    }
  }, [
    buildAuthHeaders,
    buildInterviewHeaders,
    loadPersistedReport,
    location.pathname,
    location.search,
    stopListening,
    targetReportId,
    updateTurnState,
  ]);

  // Note: Do NOT trigger camera/mic browser permission popups automatically on mount; wait until user explicitly starts voice mode.
  useEffect(() => {
    initializeSession();

    return () => {
      desiredListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        try {
          if (document.exitFullscreen) document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch {}
      }
    };
  }, [initializeSession]);

  /* =========================================================
     FULL-SCREEN & PROCTORING EXIT PROTECTION LOGIC
  ========================================================= */
  const enterFullscreen = useCallback(async () => {
    try {
      const docEl = document.documentElement;
      let fsPromise = null;
      if (docEl.requestFullscreen) {
        fsPromise = docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        fsPromise = docEl.webkitRequestFullscreen();
      } else if (docEl.mozRequestFullScreen) {
        fsPromise = docEl.mozRequestFullScreen();
      } else if (docEl.msRequestFullscreen) {
        fsPromise = docEl.msRequestFullscreen();
      }

      if (fsPromise && typeof fsPromise.then === "function") {
        await Promise.race([
          fsPromise,
          new Promise((resolve) => setTimeout(resolve, 350)),
        ]);
      }
      setIsFullscreen(true);
      return true;
    } catch (err) {
      console.warn("[InterviewRoom] Fullscreen request bypassed or failed:", err);
      setIsFullscreen(false);
      return false;
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      ) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          await document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          await document.msExitFullscreen();
        }
      }
    } catch (err) {
      console.warn("[InterviewRoom] Exit fullscreen error:", err);
    } finally {
      setIsFullscreen(false);
    }
  }, []);

  const triggerExitWarning = useCallback(
    (eventType) => {
      // Only trigger if in active voice/camera proctored interview mode
      if (activeTab !== "interview" || session?.status !== "ACTIVE" || textOnlyMode) return;
      if (isExitWarningOpenRef.current) return; // Prevent duplicate dialogs

      isExitWarningOpenRef.current = true;
      setShowExitWarning(true);
      setIsInterviewPaused(true);
      pauseStartTimeRef.current = Date.now();

      // Temporarily pause speech recognition / audio listening
      stopListening();

      // Record the exit event for monitoring
      const newEvent = {
        type: eventType,
        timestamp: new Date().toISOString(),
        questionIndex: session?.currentQuestionIndex || 0,
      };
      setExitEvents((prev) => [...prev, newEvent]);
      console.warn(`[Proctoring] Exit event detected (${eventType}):`, newEvent);

      // Persist structured event to backend when explicit candidate consent has been granted
      integrityReporterRef.current?.report(eventType, {
        questionIndex: session?.currentQuestionIndex || 0,
      });
    },
    [activeTab, session, textOnlyMode, stopListening]
  );

  const handleContinueInterview = async () => {
    // Adjust session & active 60s question deadline by the duration paused
    if (pauseStartTimeRef.current) {
      const pausedDuration = Date.now() - pauseStartTimeRef.current;
      if (session?.startedAt) {
        setSession((prev) =>
          prev ? { ...prev, startedAt: prev.startedAt + pausedDuration } : prev
        );
      }
      if (questionDeadlineRef.current) {
        const nextDeadline = questionDeadlineRef.current + pausedDuration;
        questionDeadlineRef.current = nextDeadline;
        if (session?.id) {
          const qIdx = session.currentQuestionIndex || 0;
          const qId = currentQuestion?.id || qIdx;
          try {
            sessionStorage.setItem(`prepspaces_q_exp_${session.id}_${qIdx}_${qId}`, String(nextDeadline));
          } catch {}
        }
      }
      if (questionStartRef.current) {
        const nextStart = questionStartRef.current + pausedDuration;
        questionStartRef.current = nextStart;
        if (session?.id) {
          const qIdx = session.currentQuestionIndex || 0;
          const qId = currentQuestion?.id || qIdx;
          try {
            sessionStorage.setItem(`prepspaces_q_start_${session.id}_${qIdx}_${qId}`, String(nextStart));
          } catch {}
        }
      }
    }
    pauseStartTimeRef.current = null;
    isExitWarningOpenRef.current = false;
    setShowExitWarning(false);
    setIsInterviewPaused(false);

    // Re-enter full-screen mode on explicit candidate user action
    await enterFullscreen();

    // Resume listening if mic is enabled
    setTimeout(() => {
      if (micEnabledRef.current) {
        startListening();
      }
    }, 400);
  };

  /* =========================================================
     END INTERVIEW & TEARDOWN
     * Clean media teardown: videoTrack.stop(), audioTrack.stop(), MediaRecorder.stop(), speechSynthesis.cancel()
     * Guard against double-redirects (isEndingRef.current = true)
     * Auto-save current draft answer in Live Spoken Response before redirect
     * Redirect to /interview/results with full performance report
  ========================================================= */
  const handleEndInterview = useCallback(
    async (reason = "USER_REQUESTED", overrideAnswers = null, preGeneratedReport = null) => {
      if (isEndingRef.current) return;
      isEndingRef.current = true;
      try {
        if (queuePollTimerRef.current) {
          clearInterval(queuePollTimerRef.current);
          queuePollTimerRef.current = null;
        }

        // 1. Clean Media & State Teardown Before Redirect
        stopQuestionAudio(false);
        stopListening(true);
        await exitFullscreen();

        // Stop all active webcam and microphone tracks immediately
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => {
            try {
              track.stop();
            } catch {}
          });
          streamRef.current = null;
        }
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = null;
        }

        const currentSessionId = session?.id;
        releaseTabInstanceLock(currentSessionId);
        clientInstanceIdRef.current = null;
        localStorage.removeItem("prepwise_interview_session_id");
        if (currentSessionId) {
          sessionStorage.removeItem(`prepspaces_interview_start_${currentSessionId}`);
        }

        const isCompletedOrTimeout =
          reason === "time_up" ||
          reason === "TIME_EXPIRED" ||
          reason === "COMPLETED" ||
          reason === "MAX_QUESTIONS_REACHED" ||
          reason === "USER_ENDED" ||
          reason === "USER_CONFIRMED_LEAVE_FULLSCREEN" ||
          reason === "VOICE_COMMAND";

        if (isCompletedOrTimeout) {
          // Auto-Save Current Draft: capture whatever text is currently sitting in Live Spoken Response
          let accumulatedAnswers = overrideAnswers ? [...overrideAnswers] : (answersRef.current.length > 0 ? [...answersRef.current] : [...(session?.answers || [])]);
          const currentSpoken = (transcript.trim() || interimTranscript.trim() || finalTranscriptRef.current.trim());
          const alreadyAnsweredCurrent = accumulatedAnswers.some((a) => a.questionId === currentQuestion?.id);
          const inputMode = textOnlyModeRef.current || !micEnabledRef.current ? "typed" : "voice";
          const hasTechFail = !currentSpoken && (transcriptionFailureRef.current || (micEnabledRef.current && Boolean(micError)));

          if (currentQuestion && !alreadyAnsweredCurrent && (currentSpoken.length > 0 || hasTechFail || accumulatedAnswers.length === 0)) {
            const answerStatus = hasTechFail
              ? (transcriptionFailureRef.current ? "transcription_failure" : "recording_failure")
              : undefined;
            const rubric = evaluateAnswerWithRubric(currentQuestion, currentSpoken, inputMode);
            accumulatedAnswers.push({
              questionId: currentQuestion.id,
              questionNumber: currentQuestion.questionNumber || ((session?.currentQuestionIndex || 0) + 1),
              parentQuestionId: currentQuestion.parentQuestionId || null,
              isFollowUp: Boolean(currentQuestion.isFollowUp),
              followUpQuestionText: currentQuestion.isFollowUp ? (currentQuestion.questionText || currentQuestion.question) : null,
              questionText: currentQuestion.questionText || currentQuestion.question,
              competency: currentQuestion.subtopic || currentQuestion.topic || currentQuestion.questionType || "AI Technical Competency",
              candidateTranscript: currentSpoken || "No answer provided.",
              rating_0_4: hasTechFail ? null : rubric.rating_0_4,
              score_100: hasTechFail ? null : rubric.score_100,
              rating_label: hasTechFail ? "Technical failure" : rubric.rating_label,
              is_question_echo: Boolean(!hasTechFail && rubric.isQuestionEcho),
              scores: rubric.scores,
              feedback: rubric.feedback,
              rubricFeedback: rubric.rubricFeedback,
              coveredPoints: rubric.coveredPoints || [],
              missedPoints: rubric.missedPoints || [],
              strengths: rubric.strengths || [],
              improvements: rubric.improvements || [],
              evaluatedBy: hasTechFail ? answerStatus : rubric.evaluatedBy,
              ...(answerStatus ? { answerStatus, technicalFailureReason: micError || "Speech transcription service interrupted." } : {}),
              inputMode,
            });
          }

          // Wait briefly for any in-flight answer sync so backend reuses saved evaluation without duplicating
          if (inFlightAnswerSyncsRef.current.length > 0) {
            await Promise.race([
              Promise.allSettled(inFlightAnswerSyncsRef.current),
              new Promise((resolve) => setTimeout(resolve, 2500)),
            ]);
            inFlightAnswerSyncsRef.current = [];
          }

          const completionTrackKey = currentSessionId || `local_${reason}`;
          if (completedSessionTrackedRef.current !== completionTrackKey) {
            completedSessionTrackedRef.current = completionTrackKey;
            trackEvent("interview_completed", {
              topic: session?.courseId || selectedCourseRef.current,
              module_id: session?.moduleId || selectedModuleRef.current,
              completion_reason: reason,
              answered_count: accumulatedAnswers.length,
            });
          }

          clearPendingGuestInterview();

          if (preGeneratedReport && currentSessionId && !currentSessionId.startsWith("local_")) {
            fetch(`${API_URL}/api/interviews/${currentSessionId}/leave-queue`, {
              method: "POST",
              credentials: "include",
              headers: buildInterviewHeaders(true).headers,
            }).catch(() => {});
            const reportKey = preGeneratedReport.interview_id || currentSessionId;
            SESSION_REPORT_MEMORY_CACHE.set(reportKey, preGeneratedReport);
            try {
              sessionStorage.setItem(PENDING_INTERVIEW_FEEDBACK_KEY, reportKey);
              syncPendingInterviewFeedback();
            } catch {}
            navigate(`/interview/results?id=${encodeURIComponent(reportKey)}`, {
              replace: true,
              state: { report: preGeneratedReport },
            });
            return;
          }

          if (currentSessionId && !currentSessionId.startsWith("local_")) {
            try {
              const res = await fetch(`${API_URL}/api/interviews/${currentSessionId}/end`, {
                method: "POST",
                credentials: "include",
                headers: buildInterviewHeaders(true).headers,
                body: JSON.stringify({ reason, answers: accumulatedAnswers }),
              });
              if (res.ok) {
                const data = await res.json();
                if (data.report) {
                  const reportKey = data.report.interview_id || currentSessionId;
                  SESSION_REPORT_MEMORY_CACHE.set(reportKey, data.report);
                  try {
                    sessionStorage.setItem(PENDING_INTERVIEW_FEEDBACK_KEY, reportKey);
                    syncPendingInterviewFeedback();
                  } catch {}
                  navigate(`/interview/results?id=${encodeURIComponent(reportKey)}`, {
                    replace: true,
                    state: { report: data.report },
                  });
                  return;
                }
              }
            } catch (err) {
              console.warn("[InterviewRoom] Backend end error, generating report locally:", err);
            }
          }

          // Direct auto-exit to Results page with structured local fallback report in memory when offline
          const report = buildInterviewReport(
            accumulatedAnswers,
            session?.courseTitle || session?.track || "AI Engineering & Generative AI",
            session?.courseId || selectedCourse
          );
          const fallbackReportKey = report.interview_id || currentSessionId || "latest";
          SESSION_REPORT_MEMORY_CACHE.set(fallbackReportKey, report);
          try {
            sessionStorage.setItem(PENDING_INTERVIEW_FEEDBACK_KEY, fallbackReportKey);
            syncPendingInterviewFeedback();
          } catch {}
          navigate(
            report.interview_id
              ? `/interview/results?id=${encodeURIComponent(report.interview_id)}`
              : "/interview/results",
            { replace: true, state: { report } }
          );
          return;
        }

        // User clicked End button without report completion: notify backend and navigate to home page
        clearPendingGuestInterview();
        if (currentSessionId && !currentSessionId.startsWith("local_")) {
          fetch(`${API_URL}/api/interviews/${currentSessionId}/end`, {
            method: "POST",
            credentials: "include",
            headers: buildInterviewHeaders(true).headers,
            body: JSON.stringify({ reason: "USER_ENDED" }),
          }).catch((e) => console.warn("End interview notification error:", e));
        }

        navigate("/");
      } catch (endErr) {
        console.error("[InterviewRoom] End interview recovery:", endErr);
        isEndingRef.current = false;
        navigate("/");
      }
    },
    [session, currentQuestion, transcript, interimTranscript, micError, stopListening, exitFullscreen, navigate, stopQuestionAudio, buildInterviewHeaders, syncPendingInterviewFeedback]
  );

  const handleConfirmLeaveInterview = async () => {
    isExitWarningOpenRef.current = false;
    setShowExitWarning(false);
    setIsInterviewPaused(false);
    pauseStartTimeRef.current = null;

    // Exit fullscreen
    await exitFullscreen();

    // End interview and navigate away
    handleEndInterview("USER_CONFIRMED_LEAVE_FULLSCREEN");
  };

  // Graceful browser permission revocation/restoration monitoring during active Voice/Video interviews
  useEffect(() => {
    if (activeTab !== "interview" || session?.status !== "ACTIVE" || textOnlyMode) return;
    if (typeof navigator === "undefined" || !navigator.permissions?.query) return;

    let cancelled = false;
    const cleanups = [];

    const watchPermission = async (name, isCamera) => {
      try {
        const status = await navigator.permissions.query({ name });
        if (cancelled || !status) return;
        const onChange = () => {
          if (cancelled || activeTabRef.current !== "interview" || textOnlyModeRef.current) return;
          const qIdx = activeSessionRef.current?.currentQuestionIndex || 0;
          if (status.state === "denied") {
            if (isCamera) {
              setCameraReady(false);
              setCameraEnabled(false);
              cameraEnabledRef.current = false;
              setCameraError("Camera permission was revoked. Re-enable camera access to continue.");
              if (!camInterruptedRef.current) {
                camInterruptedRef.current = true;
                integrityReporterRef.current?.report("CAMERA_INTERRUPTED", {
                  questionIndex: qIdx,
                  metadata: { reason: "permission_revoked", state: status.state },
                });
              }
            } else {
              setMicReady(false);
              setMicEnabled(false);
              micEnabledRef.current = false;
              setMicError("Microphone permission was revoked. Re-enable microphone access to continue.");
              if (!micInterruptedRef.current) {
                micInterruptedRef.current = true;
                integrityReporterRef.current?.report("MICROPHONE_INTERRUPTED", {
                  questionIndex: qIdx,
                  metadata: { reason: "permission_revoked", state: status.state },
                });
              }
            }
          } else if (status.state === "granted") {
            if (isCamera && camInterruptedRef.current) {
              camInterruptedRef.current = false;
              integrityReporterRef.current?.report("CAMERA_RESTORED", {
                questionIndex: qIdx,
                metadata: { reason: "permission_granted", state: status.state },
              });
            } else if (!isCamera && micInterruptedRef.current) {
              micInterruptedRef.current = false;
              integrityReporterRef.current?.report("MICROPHONE_RESTORED", {
                questionIndex: qIdx,
                metadata: { reason: "permission_granted", state: status.state },
              });
            }
          }
        };
        if (typeof status.addEventListener === "function") {
          status.addEventListener("change", onChange);
          cleanups.push(() => status.removeEventListener("change", onChange));
        }
      } catch {
        // Unsupported permission name in this browser — ignore gracefully
      }
    };

    watchPermission("camera", true);
    watchPermission("microphone", false);

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [activeTab, session?.status, textOnlyMode]);

  // Fullscreen and window visibility / focus event listeners
  // Note: In Text-Only mode, fullscreen/exit warnings remain disabled; tab tracking runs ONLY if candidate opted into consent.
  useEffect(() => {
    if (activeTab !== "interview" || session?.status !== "ACTIVE") {
      return;
    }

    const onVisibilityChange = () => {
      const qIdx = activeSessionRef.current?.currentQuestionIndex || 0;
      if (document.hidden || document.visibilityState === "hidden") {
        tabHiddenRef.current = true;
        if (!textOnlyMode) {
          triggerExitWarning("tab_switch");
        } else {
          // Only logs when candidate explicitly checked consent; never pauses/disrupts Text Mode
          integrityReporterRef.current?.report("TAB_SWITCH", {
            questionIndex: qIdx,
            metadata: { visibilityState: document.visibilityState },
          });
        }
      } else if (tabHiddenRef.current && document.visibilityState === "visible") {
        tabHiddenRef.current = false;
        integrityReporterRef.current?.report("TAB_RETURN", {
          questionIndex: qIdx,
          metadata: { visibilityState: document.visibilityState },
        });
      }
    };

    if (textOnlyMode) {
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () => {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    }

    const onFullscreenChange = () => {
      const isCurrentlyFs = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFs);
      const qIdx = activeSessionRef.current?.currentQuestionIndex || 0;
      if (!isCurrentlyFs) {
        if (wasFullscreenActiveRef.current) {
          wasFullscreenActiveRef.current = false;
        }
        triggerExitWarning("fullscreen_exit");
      } else {
        if (!wasFullscreenActiveRef.current) {
          wasFullscreenActiveRef.current = true;
          integrityReporterRef.current?.report("FULLSCREEN_ENTER", {
            questionIndex: qIdx,
          });
        }
      }
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.keyCode === 27) {
        triggerExitWarning("esc_key");
      }
    };

    const onBlur = () => {
      setTimeout(() => {
        if (
          !document.hasFocus() &&
          activeTab === "interview" &&
          session?.status === "ACTIVE"
        ) {
          triggerExitWarning("window_blur");
        }
      }, 250);
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    document.addEventListener("mozfullscreenchange", onFullscreenChange);
    document.addEventListener("MSFullscreenChange", onFullscreenChange);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", onFullscreenChange);
      document.removeEventListener("mozfullscreenchange", onFullscreenChange);
      document.removeEventListener("MSFullscreenChange", onFullscreenChange);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
    };
  }, [activeTab, session?.status, textOnlyMode, triggerExitWarning]);

  /* =========================================================
     COMPULSORY 60-SECOND PER-QUESTION TIMER SYNC
     * Each question gets a strict 60s sequential window (resets on advance/Keep Going)
     * Automatically locks input and submits/records `timed_out` at 00:00
  ========================================================= */
  const initQuestionDeadline = useCallback((sessId, qIdx, qId, explicitDeadlineMs = null) => {
    const now = Date.now();
    if (!sessId) {
      const d = now + QUESTION_WINDOW_SECONDS * 1000;
      questionDeadlineRef.current = d;
      questionStartRef.current = now;
      setTimeRemaining(QUESTION_WINDOW_SECONDS);
      setMinSubmitRemaining(MIN_RESPONSE_SECONDS);
      return d;
    }
    const qKey = `prepspaces_q_exp_${sessId}_${qIdx}_${qId ?? qIdx}`;
    const startKey = `prepspaces_q_start_${sessId}_${qIdx}_${qId ?? qIdx}`;
    let deadline = null;
    let qStart = null;
    try {
      const storedExp = Number(sessionStorage.getItem(qKey));
      if (storedExp && Number.isFinite(storedExp)) deadline = storedExp;
      const storedStart = Number(sessionStorage.getItem(startKey));
      if (storedStart && Number.isFinite(storedStart) && storedStart <= now) qStart = storedStart;
    } catch {}
    if (!deadline) {
      deadline =
        explicitDeadlineMs && Number.isFinite(Number(explicitDeadlineMs)) && explicitDeadlineMs <= now + QUESTION_WINDOW_SECONDS * 1000 + 2000
          ? Number(explicitDeadlineMs)
          : now + QUESTION_WINDOW_SECONDS * 1000;
      try {
        sessionStorage.setItem(qKey, String(deadline));
      } catch {}
    }
    const minConsistentStart = deadline - QUESTION_WINDOW_SECONDS * 1000;
    if (!qStart || qStart < minConsistentStart) {
      qStart = Math.max(now, minConsistentStart);
      if (qStart > now) qStart = now;
      try {
        sessionStorage.setItem(startKey, String(qStart));
      } catch {}
    }
    questionDeadlineRef.current = deadline;
    questionStartRef.current = qStart;
    const rem = Math.max(0, Math.ceil((deadline - now) / 1000));
    const minRem = rem <= 0 ? 0 : Math.max(0, Math.ceil((qStart + MIN_RESPONSE_SECONDS * 1000 - now) / 1000));
    setTimeRemaining(rem);
    setMinSubmitRemaining(minRem);
    if (rem > 0) setLockedQuestionKey(null);
    return deadline;
  }, []);

  useEffect(() => {
    if (!session || session.status !== "ACTIVE" || activeTab !== "interview" || !currentQuestion) return;

    const qIdx = session.currentQuestionIndex || 0;
    const qId = currentQuestion.id || qIdx;
    const timerKey = `${session.id}::${qIdx}::${qId}`;
    const qKey = `prepspaces_q_exp_${session.id}_${qIdx}_${qId}`;
    const startKey = `prepspaces_q_start_${session.id}_${qIdx}_${qId}`;
    const mountNow = Date.now();

    let deadline = null;
    let qStart = null;
    try {
      const stored = Number(sessionStorage.getItem(qKey));
      if (stored && Number.isFinite(stored)) deadline = stored;
      const storedStart = Number(sessionStorage.getItem(startKey));
      if (storedStart && Number.isFinite(storedStart) && storedStart <= mountNow) qStart = storedStart;
    } catch {}
    if (!deadline) {
      const qExp = currentQuestion.questionExpiresAt || session.questionExpiresAt;
      deadline =
        qExp && Number.isFinite(Number(qExp)) && qExp <= mountNow + QUESTION_WINDOW_SECONDS * 1000 + 2000
          ? Number(qExp)
          : mountNow + QUESTION_WINDOW_SECONDS * 1000;
      try {
        sessionStorage.setItem(qKey, String(deadline));
      } catch {}
    }
    const minConsistentStart = deadline - QUESTION_WINDOW_SECONDS * 1000;
    if (!qStart || qStart < minConsistentStart) {
      qStart = mountNow;
      try {
        sessionStorage.setItem(startKey, String(qStart));
      } catch {}
    }
    questionDeadlineRef.current = deadline;
    questionStartRef.current = qStart;

    const tick = () => {
      if (isInterviewPaused) return;
      const now = Date.now();
      const activeDeadline = questionDeadlineRef.current || deadline;
      const activeStart = questionStartRef.current || qStart;
      const remaining = Math.max(0, Math.ceil((activeDeadline - now) / 1000));
      const minRemaining =
        remaining <= 0 ? 0 : Math.max(0, Math.ceil((activeStart + MIN_RESPONSE_SECONDS * 1000 - now) / 1000));
      setTimeRemaining(remaining);
      setMinSubmitRemaining(minRemaining);
      if (submitBtnRef.current && minRemaining > 0) {
        submitBtnRef.current.disabled = true;
      }

      if (remaining <= 0) {
        setLockedQuestionKey(timerKey);
        stopListening(false);
        stopQuestionAudio(false);
      }
    };

    tick();
    const interval = setInterval(tick, 500);

    return () => {
      clearInterval(interval);
    };
  }, [
    session?.id,
    session?.status,
    session?.currentQuestionIndex,
    currentQuestion?.id,
    activeTab,
    isInterviewPaused,
    stopListening,
    stopQuestionAudio,
  ]);

  const formatTimer = (seconds) => {
    const s = Math.max(0, Math.floor(seconds || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  /* =========================================================
     START INTERVIEW (VOICE OR ZERO-PERMISSION TEXT MODE)
  ========================================================= */
  const proceedToActiveInterview = useCallback(
    (
      sessionData,
      questionData,
      slotId = "slot_1",
      assignedKeyIndex = 1,
      { mode = textOnlyModeRef.current ? "text" : "voice" } = {}
    ) => {
      const useTextMode = mode === "text";
      if (!useTextMode) {
        enterFullscreen().catch((e) => console.warn("Fullscreen request error:", e));
      }

      const baseSess = normalizeClientSessionWithBlueprint(
        sessionData || session,
        selectedExperienceRef.current,
        session?.questions
      );
      const startTime = Date.now();
      const duration = baseSess?.timerDurationSeconds || DEFAULT_SESSION_DURATION_SECONDS;
      const firstQ = questionData || baseSess?.questions?.[0] || FALLBACK_AI_QUESTION;
      if (baseSess?.id) {
        sessionStorage.setItem(`prepspaces_interview_start_${baseSess.id}`, String(startTime));
      }
      initQuestionDeadline(baseSess?.id, 0, firstQ?.id || 0, Date.now() + QUESTION_WINDOW_SECONDS * 1000);

      if (useTextMode) {
        setTextOnlyMode(true);
        setMicEnabled(false);
        micEnabledRef.current = false;
        setCameraEnabled(false);
        cameraEnabledRef.current = false;
        desiredListeningRef.current = false;
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => {
            try {
              track.stop();
            } catch {}
          });
          streamRef.current = null;
        }
        stopQuestionAudio(false);
      } else {
        setTextOnlyMode(false);
        setMicEnabled(true);
        micEnabledRef.current = true;
        desiredListeningRef.current = true;
        if (streamRef.current) {
          streamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = true;
          });
        }
      }

      const active = {
        ...baseSess,
        status: "ACTIVE",
        startedAt: startTime,
        timerDurationSeconds: duration,
        slotId,
        assignedKeyIndex,
      };
      setSession(active);
      setCurrentQuestion(questionData || baseSess?.questions?.[0] || FALLBACK_AI_QUESTION);
      setActiveTab("interview");

      if (startedSessionTrackedRef.current !== active.id) {
        startedSessionTrackedRef.current = active.id;
        const trackCourse = getCourseById(active.courseId || selectedCourseRef.current);
        trackEvent("interview_started", {
          topic: active.courseId || selectedCourseRef.current,
          role: trackCourse?.title,
          module_id: active.moduleId || selectedModuleRef.current,
          mode: useTextMode ? "text" : "voice",
        });
      }

      updateTurnState("USER_LISTENING");
      if (useTextMode) {
        stopListening(false);
      } else {
        startListening();
      }
    },
    [session, enterFullscreen, updateTurnState, startListening, stopListening, stopQuestionAudio]
  );

  const handleLeaveQueue = useCallback(async () => {
    if (queuePollTimerRef.current) {
      clearInterval(queuePollTimerRef.current);
      queuePollTimerRef.current = null;
    }
    setQueueState({ isQueued: false, position: null, total: null, estimatedWaitSeconds: null, message: null });
    setQueueError("");
    if (session?.id && !String(session.id).startsWith("local_")) {
      try {
        await fetch(`${API_URL}/api/interviews/${session.id}/leave-queue`, {
          method: "POST",
          credentials: "include",
          headers: buildInterviewHeaders(false).headers,
        });
      } catch (_) {}
    }
  }, [session, buildInterviewHeaders]);

  const handleStartInterview = async ({ mode = "voice" } = {}) => {
    if (!session || sessionLoading || guestQuotaError || startingInterviewRef.current) return;
    const isTextMode = mode === "text";

    // Require explicit consent before activating monitoring in Voice/Video mode
    if (!isTextMode && !integrityConsentRef.current) {
      setIntegrityConsentError(
        "Please confirm the session monitoring notice before starting your Voice/Video interview."
      );
      return;
    }

    startingInterviewRef.current = true;
    try {
      setResumableSession(null);
      setPermissionError("");
      setQueueError("");
      setIntegrityConsentError("");
      setSessionConflictError("");
      unlockSpeechAndAudio();

      if (isTextMode) {
        // First-class Text Interview: zero camera/microphone requirement, zero getUserMedia calls
        setTextOnlyMode(true);
        textOnlyModeRef.current = true;
        setCameraError("");
        setMicError("");
        trackTextModeSelected("preflight_text_button");
      } else {
        // Voice/Video Interview: strictly require BOTH live camera video AND live microphone audio
        setTextOnlyMode(false);
        textOnlyModeRef.current = false;
        setMicExplainConfirmed(true);
        const liveNow = hasLiveMediaStream(streamRef.current);
        if (!liveNow.hasLiveVideo || !liveNow.hasLiveAudio) {
          const granted = await startCamera();
          if (!granted) {
            setPermissionError((prev) => prev || buildMicErrorHelpMessage({ name: "NotAllowedError" }));
            return;
          }
        }
        const postCheck = hasLiveMediaStream(streamRef.current);
        if (!postCheck.hasLiveVideo || !postCheck.hasLiveAudio) {
          setPermissionError(
            buildMicErrorHelpMessage(
              { name: "NotFoundError" },
              { missingCam: !postCheck.hasLiveVideo, missingMic: !postCheck.hasLiveAudio }
            )
          );
          setCameraReady(postCheck.hasLiveVideo);
          setMicReady(postCheck.hasLiveAudio);
          return;
        }
      }

      if (String(session.id).startsWith("local_")) {
        proceedToActiveInterview(session, session?.questions?.[0], "slot_1", 1, { mode });
        return;
      }

      setSessionLoading(true);

      const { clientInstanceId } = await acquireTabClientInstanceId(session.id);
      clientInstanceIdRef.current = clientInstanceId;
      const startHeaders = buildInterviewHeaders(true).headers;
      if (clientInstanceId) {
        startHeaders["x-client-instance-id"] = clientInstanceId;
      }

      const res = await fetch(`${API_URL}/api/interviews/${session.id}/start`, {
        method: "POST",
        credentials: "include",
        headers: startHeaders,
        body: JSON.stringify({
          mode,
          ...(clientInstanceId ? { clientInstanceId } : {}),
          integrityConsent: {
            granted: Boolean(integrityConsentRef.current),
            version: INTEGRITY_CONSENT_VERSION,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 409 && (data.conflict || data.error === "SESSION_CONFLICT")) {
        setSessionConflictError(
          data.message ||
            "This interview session is currently active in another browser tab or device. Please close the other window to continue here."
        );
        return;
      }

      if (res.status === 429 || data.status === "QUEUE_FULL") {
        setQueueError(
          data.message ||
            "All interview slots and the waiting queue are currently full. Please try again in a few minutes."
        );
        return;
      }

      if (data.status === "QUEUED") {
        setQueueState({
          isQueued: true,
          position: data.queuePosition,
          candidatesAhead: data.candidatesAhead ?? Math.max(0, (data.queuePosition || 1) - 1),
          total: data.queueTotal,
          waitingStatus: data.waitingStatus || "WAITING",
          admittedConfirmation: false,
          estimatedWaitSeconds: data.estimatedWaitSeconds || data.queuePosition * 45,
          message: data.message,
        });

        if (queuePollTimerRef.current) clearInterval(queuePollTimerRef.current);
        queuePollTimerRef.current = setInterval(async () => {
          try {
            const pollRes = await fetch(`${API_URL}/api/interviews/${session.id}/queue-status`, {
              credentials: "include",
              headers: buildAuthHeaders(),
            });
            if (!pollRes.ok) return;
            const pollData = await pollRes.json();

            if (pollData.status === "ADMITTED") {
              if (queuePollTimerRef.current) {
                clearInterval(queuePollTimerRef.current);
                queuePollTimerRef.current = null;
              }
              setQueueState((prev) => ({
                ...prev,
                waitingStatus: "ADMITTED",
                admittedConfirmation: true,
                candidatesAhead: 0,
                message: isTextMode
                  ? "Slot confirmed! Starting your interview now..."
                  : "Slot confirmed! Checking devices and starting your interview...",
              }));
              const admittedSession = pollData.session
                ? { ...pollData.session, engine: pollData.engine || pollData.session.engine || "groq_legacy" }
                : pollData.session;
              setTimeout(() => {
                if (!isTextMode) {
                  const admittedCheck = hasLiveMediaStream(streamRef.current);
                  if (!admittedCheck.hasLiveVideo || !admittedCheck.hasLiveAudio) {
                    setQueueState({
                      isQueued: false,
                      position: null,
                      candidatesAhead: null,
                      total: null,
                      waitingStatus: null,
                      admittedConfirmation: false,
                      estimatedWaitSeconds: null,
                      message: null,
                    });
                    setPermissionError(
                      buildMicErrorHelpMessage(
                        { name: "NotFoundError" },
                        { missingCam: !admittedCheck.hasLiveVideo, missingMic: !admittedCheck.hasLiveAudio }
                      )
                    );
                    return;
                  }
                }
                setQueueState({
                  isQueued: false,
                  position: null,
                  candidatesAhead: null,
                  total: null,
                  waitingStatus: null,
                  admittedConfirmation: false,
                  estimatedWaitSeconds: null,
                  message: null,
                });
                proceedToActiveInterview(
                  admittedSession,
                  pollData.currentQuestion,
                  pollData.slotId,
                  pollData.assignedKeyIndex,
                  { mode }
                );
              }, 300);
            } else if (pollData.status === "QUEUED") {
              setQueueState((prev) => ({
                ...prev,
                position: pollData.queuePosition,
                candidatesAhead: pollData.candidatesAhead ?? Math.max(0, (pollData.queuePosition || 1) - 1),
                total: pollData.queueTotal,
                waitingStatus: pollData.waitingStatus || "WAITING",
                estimatedWaitSeconds: pollData.estimatedWaitSeconds || pollData.queuePosition * 45,
              }));
            }
          } catch (pollErr) {
            console.warn("Queue polling check notice:", pollErr);
          }
        }, 2000);

        return;
      }

      if (res.ok && (data.status === "ADMITTED" || data.session)) {
        if (!isTextMode) {
          const finalLive = hasLiveMediaStream(streamRef.current);
          if (!finalLive.hasLiveVideo || !finalLive.hasLiveAudio) {
            setPermissionError(
              buildMicErrorHelpMessage(
                { name: "NotFoundError" },
                { missingCam: !finalLive.hasLiveVideo, missingMic: !finalLive.hasLiveAudio }
              )
            );
            setCameraReady(finalLive.hasLiveVideo);
            setMicReady(finalLive.hasLiveAudio);
            return;
          }
        }
        const admittedSession = data.session
          ? { ...data.session, engine: data.engine || data.session.engine || "groq_legacy" }
          : data.session;
        proceedToActiveInterview(admittedSession, data.currentQuestion, data.slotId, data.assignedKeyIndex, { mode });
        return;
      }

      throw new Error(data.message || "Backend start unavailable");
    } catch (err) {
      console.warn("[InterviewRoom] Starting interview in local mode:", err);
      if (!isTextMode) {
        const fallbackLive = hasLiveMediaStream(streamRef.current);
        if (!fallbackLive.hasLiveVideo || !fallbackLive.hasLiveAudio) {
          setPermissionError(
            buildMicErrorHelpMessage(
              { name: "NotFoundError" },
              { missingCam: !fallbackLive.hasLiveVideo, missingMic: !fallbackLive.hasLiveAudio }
            )
          );
          return;
        }
      }
      proceedToActiveInterview(session, session?.questions?.[0], "slot_1", 1, { mode });
    } finally {
      setSessionLoading(false);
      startingInterviewRef.current = false;
    }
  };

  const handleStartTextOnlyInterview = () => handleStartInterview({ mode: "text" });

  const handleKeepGoing = async () => {
    if (!session) return;
    unlockSpeechAndAudio();
    if (inFlightAnswerSyncsRef.current.length > 0) {
      const pendingSyncs = [...inFlightAnswerSyncsRef.current];
      inFlightAnswerSyncsRef.current = [];
      await Promise.allSettled(pendingSyncs);
    }
    const blueprintTotal =
      session.levelTotalQuestions ||
      getExperienceBlueprint(session.experienceLevel || selectedExperience).totalQuestions ||
      DEFAULT_SESSION_QUESTIONS;
    const currentMax = session.maxQuestions || DEFAULT_SESSION_QUESTIONS;
    const remainingExt = Math.max(1, blueprintTotal - currentMax);
    let updatedMax = Math.min(MAX_QUESTIONS, blueprintTotal);
    let updatedSession = session;

    if (session.id && !String(session.id).startsWith("local_")) {
      try {
        const res = await fetch(`${API_URL}/api/interviews/${session.id}/extend`, {
          method: "POST",
          credentials: "include",
          headers: buildInterviewHeaders(true).headers,
          body: JSON.stringify({ extraQuestions: remainingExt, addQuestions: remainingExt }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.session) {
            updatedSession = data.session;
            updatedMax = data.session.maxQuestions || updatedMax;
          }
        }
      } catch (err) {
        console.warn("[InterviewRoom] Offline extend fallback:", err);
      }
    }

    const normalizedUpdated = normalizeClientSessionWithBlueprint(
      {
        ...updatedSession,
        extended: true,
        sprintMilestoneReached: false,
      },
      session.experienceLevel || selectedExperience,
      session.questions
    );
    updatedMax = Math.min(MAX_QUESTIONS, normalizedUpdated.levelTotalQuestions || blueprintTotal);

    const nextIdx = Math.min(
      Math.max(DEFAULT_SESSION_QUESTIONS, session.currentQuestionIndex || DEFAULT_SESSION_QUESTIONS),
      (normalizedUpdated.questions?.length || 1) - 1
    );
    const nextQ = normalizedUpdated.questions?.[nextIdx] || session.questions?.[nextIdx] || FALLBACK_AI_QUESTION;
    const freshDeadline = Date.now() + QUESTION_WINDOW_SECONDS * 1000;
    initQuestionDeadline(normalizedUpdated.id, nextIdx, nextQ?.id || nextIdx, freshDeadline);
    setSession({
      ...normalizedUpdated,
      status: "ACTIVE",
      maxQuestions: updatedMax,
      levelTotalQuestions: normalizedUpdated.levelTotalQuestions || blueprintTotal,
      extended: true,
      sprintMilestoneReached: false,
      timerDurationSeconds: normalizedUpdated.durationSeconds || updatedMax * QUESTION_WINDOW_SECONDS,
      currentQuestionIndex: nextIdx,
      questionStartedAt: Date.now(),
      questionExpiresAt: freshDeadline,
      answers: answersRef.current,
    });
    if (!textOnlyModeRef.current) {
      const keepCheck = hasLiveMediaStream(streamRef.current);
      if (!keepCheck.hasLiveVideo || !keepCheck.hasLiveAudio) {
        const ok = await startCamera();
        if (!ok) return;
      }
    }
    setCurrentQuestion(nextQ);
    setActiveTab("interview");
    if (!textOnlyModeRef.current) {
      enterFullscreen().catch(() => {});
    }
    if (!textOnlyModeRef.current && micEnabledRef.current) {
      updateTurnState("USER_LISTENING");
      startListening();
    } else {
      updateTurnState(textOnlyModeRef.current ? "USER_LISTENING" : "MUTED");
    }
  };

  /* =========================================================
     SUBMIT ANSWER & ADVANCE QUESTION (GUEST Q1 TRIAL + 3Q SPRINT + EXTEND)
  ========================================================= */
  const handleContinueFromQ1Preview = useCallback(async () => {
    if (!session) return;
    unlockSpeechAndAudio();
    if (session.id) {
      try {
        sessionStorage.removeItem(`prepspaces_q1_preview_${session.id}`);
      } catch {}
    }
    setQ1PreviewData(null);
    enterFullscreen().catch(() => {});
    const nextIndex = Math.max(1, session.currentQuestionIndex || 1);
    const nextQ = session.activeFollowUp || session.questions?.[nextIndex] || session.questions?.[0] || FALLBACK_AI_QUESTION;
    const freshDeadline = Date.now() + QUESTION_WINDOW_SECONDS * 1000;
    initQuestionDeadline(session.id, nextIndex, nextQ?.id || nextIndex, freshDeadline);
    setSession((prev) =>
      prev
        ? {
            ...prev,
            status: "ACTIVE",
            currentQuestionIndex: nextIndex,
            questionStartedAt: Date.now(),
            questionExpiresAt: freshDeadline,
          }
        : prev
    );
    setCurrentQuestion(nextQ);
    setActiveTab("interview");
    if (!textOnlyModeRef.current && micEnabledRef.current) {
      updateTurnState("USER_LISTENING");
      startListening();
    } else {
      updateTurnState(textOnlyModeRef.current ? "USER_LISTENING" : "MUTED");
      stopListening(false);
    }
  }, [session, enterFullscreen, updateTurnState, startListening, stopListening, unlockSpeechAndAudio, initQuestionDeadline]);

  const handleSubmitAnswer = async ({ timedOutAuto = false } = {}) => {
    if (!session || !currentQuestion || isEndingRef.current || isSubmittingAnswer) return;
    const currentQKey = `${session.id}::${session.currentQuestionIndex || 0}::${currentQuestion.id || (session.currentQuestionIndex || 0)}`;
    if (!timedOutAuto && (lockedQuestionKey === currentQKey || timeRemaining <= 0)) return;
    if (!timedOutAuto && minSubmitRemaining > 0) {
      if (submitBtnRef.current) {
        submitBtnRef.current.disabled = true;
      }
      setSubmitValidationNotice("Please spend at least 30 seconds answering this question before submitting.");
      return;
    }
    // Keep mobile speech synthesis unlocked synchronously across question transitions
    unlockSpeechAndAudio();

    const maxQuestions = session.maxQuestions || DEFAULT_SESSION_QUESTIONS;
    const levelTotalQuestions =
      session.levelTotalQuestions ||
      getExperienceBlueprint(session.experienceLevel || selectedExperience).totalQuestions ||
      maxQuestions;
    const currentIdx = session.currentQuestionIndex || 0;
    const qToSubmit = currentQuestion;
    const isGuestQ1Preview = !auth?.isAuthenticated && currentIdx === 0 && !qToSubmit.isFollowUp;
    const isFinalQuestion = currentIdx >= maxQuestions - 1;
    const isGuestUser = !authRef.current?.token && !getStoredToken();

    const combinedSpoken = [transcript.trim(), interimTranscript.trim()].filter(Boolean).join(" ");
    const answerText = combinedSpoken || finalTranscriptRef.current.trim();
    const answerWords = answerText ? answerText.split(/\s+/).filter(Boolean) : [];
    const inputMode = textOnlyModeRef.current || !micEnabledRef.current ? "typed" : "voice";
    const hadCaptureFailure =
      answerWords.length === 0 &&
      (transcriptionFailureRef.current || (micEnabledRef.current && Boolean(micError)));
    const failureStatus = transcriptionFailureRef.current ? "transcription_failure" : "recording_failure";

    // Compulsory 60-second per-question rule: candidates cannot manually skip blank/under-3-word answers
    if (!timedOutAuto && answerWords.length < 3 && !hadCaptureFailure) {
      setSubmitValidationNotice("Please type or speak at least 3 words before submitting — questions cannot be skipped.");
      return;
    }
    setSubmitValidationNotice("");

    const isBlankTimedOut = Boolean(timedOutAuto && answerWords.length < 3 && !hadCaptureFailure);
    const idempMapKey = `${session.id}::${qToSubmit.id || currentIdx}`;
    let submissionIdempotencyKey = submissionKeyByQuestionRef.current.get(idempMapKey);
    if (!submissionIdempotencyKey) {
      submissionIdempotencyKey = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      submissionKeyByQuestionRef.current.set(idempMapKey, submissionIdempotencyKey);
    }

    // 1. Authoritative local fallback evaluation (or zero-token timeout record)
    const localRubric = isBlankTimedOut
      ? {
          rating_0_4: 0,
          score_100: 0,
          rating_label: "Timed out (no response within 60s)",
          isQuestionEcho: false,
          scores: {},
          feedback: "60-second timer expired before a response was submitted.",
          rubricFeedback: {},
          coveredPoints: [],
          missedPoints: qToSubmit.expectedPoints || [],
          strengths: [],
          improvements: ["Respond aloud or begin typing within the 60-second window before the question locks."],
          evaluatedBy: "timer-expired-filter",
        }
      : evaluateAnswerWithRubric(qToSubmit, answerText, inputMode);

    const newAnswer = {
      questionId: qToSubmit.id,
      questionNumber: qToSubmit.questionNumber || currentIdx + 1,
      submissionIdempotencyKey,
      parentQuestionId: qToSubmit.parentQuestionId || null,
      isFollowUp: Boolean(qToSubmit.isFollowUp),
      isSlottedFollowUp: Boolean(qToSubmit.isSlottedFollowUp),
      followUpQuestionText: qToSubmit.isFollowUp ? (qToSubmit.questionText || qToSubmit.question) : null,
      questionText: qToSubmit.questionText || qToSubmit.question,
      competency: qToSubmit.subtopic || qToSubmit.topic || qToSubmit.questionType || "AI Technical Competency",
      candidateTranscript: isBlankTimedOut
        ? "Timed out — no response submitted within 60 seconds."
        : answerText || "No answer provided.",
      rating_0_4: localRubric.rating_0_4,
      score_100: localRubric.score_100,
      rating_label: localRubric.rating_label,
      answer_status: isBlankTimedOut ? "timed_out" : hadCaptureFailure ? failureStatus : undefined,
      answerStatus: isBlankTimedOut ? "timed_out" : hadCaptureFailure ? failureStatus : undefined,
      is_question_echo: Boolean(localRubric.isQuestionEcho),
      scores: localRubric.scores,
      feedback: localRubric.feedback,
      rubricFeedback: localRubric.rubricFeedback,
      coveredPoints: localRubric.coveredPoints || [],
      missedPoints: localRubric.missedPoints || [],
      strengths: localRubric.strengths || [],
      improvements: localRubric.improvements || [],
      reference_answer: qToSubmit.context ? qToSubmit.context.replace(/^Expected focus areas:\s*/i, "").trim() : "",
      evaluatedBy: localRubric.evaluatedBy,
      inputMode,
    };

    const isFirstAnswer = answersRef.current.length === 0;
    const accumulatedAnswers = [...answersRef.current, newAnswer];
    answersRef.current = accumulatedAnswers;
    if (isFirstAnswer) {
      trackEvent("first_answer_submitted", {
        topic: session.courseId || selectedCourse,
        module_id: session.moduleId || selectedModule,
        input_mode: inputMode,
      });
    }
    if (inputMode === "typed") {
      trackTextModeSelected("typed_answer_submit");
    }

    // Invalidate question token so in-flight Whisper/VAD chunks from this question are discarded
    currentQuestionTokenRef.current += 1;
    recognitionTokenRef.current = currentQuestionTokenRef.current;

    if (mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.ondataavailable = null;
        mediaRecorderRef.current.onstop = null;
        if (mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      } catch {}
    }
    activeVadSessionRef.current = null;

    if (recognitionRef.current && isRecognizingRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      isRecognizingRef.current = false;
    }

    stopQuestionAudio(false);

    // Clear input fields immediately
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";

    // 3. Coordinator Evaluation + Live Follow-Up / Adaptive Next Question / Two-Phase Pre-Fallback Notification
    transcriptionFailureRef.current = false;

    const canCheckFollowUp =
      !isGuestQ1Preview &&
      !isBlankTimedOut &&
      Boolean(auth?.isAuthenticated) &&
      session.followUpsEnabled !== false &&
      !qToSubmit.isFollowUp &&
      currentIdx < maxQuestions - 1 &&
      !hadCaptureFailure &&
      answerWords.length >= 4 &&
      !localRubric.isQuestionEcho &&
      timeRemaining >= 15 &&
      (session.followUpsAskedCount || 0) < (session.maxTotalFollowUps ?? 2) &&
      Boolean(session.id && !String(session.id).startsWith("local_"));

    const isSprintBoundary =
      !isGuestUser &&
      !session.extended &&
      currentIdx + 1 === DEFAULT_SESSION_QUESTIONS &&
      maxQuestions === DEFAULT_SESSION_QUESTIONS &&
      levelTotalQuestions > DEFAULT_SESSION_QUESTIONS;
    const shouldAwaitBackend = Boolean(
      (session.id && !String(session.id).startsWith("local_")) ||
        isGuestQ1Preview ||
        canCheckFollowUp ||
        !isFinalQuestion ||
        isSprintBoundary
    );
    const awaitTimeoutMs = 15000;

    const syncAnswerWithCoordinator = async () => {
      try {
        const reqHeaders = {
          ...buildInterviewHeaders(true).headers,
          "X-PrepSpaces-TwoPhase-Fallback": "1",
          "X-Idempotency-Key": submissionIdempotencyKey,
        };
        const baseBody = {
          questionId: qToSubmit.id,
          submissionIdempotencyKey,
          timedOut: isBlankTimedOut,
          transcript: isBlankTimedOut ? "" : answerText,
          inputMode,
          durationMs: Math.max(1000, (QUESTION_WINDOW_SECONDS - timeRemaining) * 1000),
          slotId: session.slotId || null,
          assignedKeyIndex: session.assignedKeyIndex || null,
          remainingSeconds: timeRemaining,
          skipFollowUp: isGuestQ1Preview || isBlankTimedOut || Boolean(qToSubmit.isFollowUp) || !canCheckFollowUp,
          ...(qToSubmit.isFollowUp
            ? {
                parentQuestionId: qToSubmit.parentQuestionId,
                followUpQuestionText: qToSubmit.questionText || qToSubmit.question,
              }
            : {}),
          ...(isBlankTimedOut
            ? {
                answerStatus: "timed_out",
              }
            : hadCaptureFailure
            ? {
                answerStatus: failureStatus,
                technicalFailureReason: micError || "Speech transcription service was interrupted.",
              }
            : {}),
        };

        const res1 = await fetch(`${API_URL}/api/interviews/${session.id}/answers`, {
          method: "POST",
          credentials: "include",
          headers: reqHeaders,
          body: JSON.stringify(baseBody),
        });

        const data1 = await res1.json().catch(() => ({}));

        if (res1.status === 400 && (data1.error === "MIN_RESPONSE_TIME_NOT_MET" || data1.error === "SKIP_NOT_ALLOWED")) {
          return {
            ...data1,
            httpStatus: 400,
            minTimeRejected: data1.error === "MIN_RESPONSE_TIME_NOT_MET",
            skipRejected: data1.error === "SKIP_NOT_ALLOWED",
          };
        }

        if (res1.status === 202 && data1.fallbackPending) {
          setServiceCooldownNotice(
            data1.notificationMessage ||
              "AI service is temporarily busy. We are checking service availability and backup options. Your interview progress is safely saved and will be preserved."
          );
          await new Promise((r) => setTimeout(r, 80));

          const res2 = await fetch(`${API_URL}/api/interviews/${session.id}/answers`, {
            method: "POST",
            credentials: "include",
            headers: buildInterviewHeaders(true).headers,
            body: JSON.stringify({ ...baseBody, allowBackupFallback: true }),
          });
          return await res2.json().catch(() => data1);
        }

        if (data1.notificationMessage) {
          setServiceCooldownNotice(data1.notificationMessage);
        }
        return data1;
      } catch (err) {
        console.warn("[InterviewRoom] Answer evaluation sync error:", err);
        return null;
      }
    };

    let syncData = null;
    if (session.id && !String(session.id).startsWith("local_")) {
      const syncPromise = syncAnswerWithCoordinator();
      if (shouldAwaitBackend) {
        setIsSubmittingAnswer(true);
        try {
          syncData = await Promise.race([
            syncPromise,
            new Promise((resolve) => setTimeout(() => resolve(null), awaitTimeoutMs)),
          ]);
          if (!syncData) {
            inFlightAnswerSyncsRef.current.push(syncPromise);
          }
        } finally {
          setIsSubmittingAnswer(false);
        }
      } else {
        inFlightAnswerSyncsRef.current.push(syncPromise);
      }
    }

    if (syncData?.minTimeRejected || syncData?.skipRejected) {
      answersRef.current = accumulatedAnswers.slice(0, -1);
      submissionKeyByQuestionRef.current.delete(idempMapKey);
      if (answerText) {
        setTranscript(answerText);
        finalTranscriptRef.current = answerText;
      }
      if (syncData.minTimeRejected) {
        const remMin = Math.max(1, Number(syncData.remainingMinSeconds) || MIN_RESPONSE_SECONDS);
        const repairedStart = Date.now() - Math.max(0, (MIN_RESPONSE_SECONDS - remMin) * 1000);
        questionStartRef.current = repairedStart;
        setMinSubmitRemaining(remMin);
        if (session.id) {
          try {
            sessionStorage.setItem(
              `prepspaces_q_start_${session.id}_${currentIdx}_${qToSubmit.id ?? currentIdx}`,
              String(repairedStart)
            );
          } catch {}
        }
      }
      setSubmitValidationNotice(
        syncData.message ||
          (syncData.minTimeRejected
            ? "Please spend at least 30 seconds answering this question before submitting."
            : "Please type or speak at least 3 words before submitting — questions cannot be skipped.")
      );
      return;
    }

    // Reconcile backend evaluation onto local newAnswer copy when returned in time
    if (syncData?.evaluation) {
      const ev = syncData.evaluation;
      newAnswer.rating_0_4 = ev.rating_0_4 ?? newAnswer.rating_0_4;
      newAnswer.score_100 = ev.score_100 ?? newAnswer.score_100;
      newAnswer.rating_label = ev.rating_label || newAnswer.rating_label;
      newAnswer.answer_status = isBlankTimedOut ? "timed_out" : (ev.answer_status || newAnswer.answer_status);
      newAnswer.is_question_echo = Boolean(ev.is_question_echo ?? newAnswer.is_question_echo);
      newAnswer.feedback = ev.evaluation_reasoning || ev.feedback || newAnswer.feedback;
      newAnswer.strengths = Array.isArray(ev.strengths) ? ev.strengths : newAnswer.strengths;
      newAnswer.missedPoints = Array.isArray(ev.missing_concepts) ? ev.missing_concepts : newAnswer.missedPoints;
      newAnswer.improvements = Array.isArray(ev.improvement_suggestions) ? ev.improvement_suggestions : newAnswer.improvements;
      newAnswer.reference_answer = ev.reference_answer || newAnswer.reference_answer;
      newAnswer.evaluatedBy = ev.evaluatedBy || newAnswer.evaluatedBy;
      answersRef.current = [...accumulatedAnswers.slice(0, -1), newAnswer];
    }

    const finalAccumulatedAnswers = answersRef.current;

    // 4A. Guest Progressive Q1 Feedback Preview Gate
    if (isGuestQ1Preview) {
      const evalObj = syncData?.evaluation || {
        rating_0_4: newAnswer.rating_0_4,
        score_100: newAnswer.score_100,
        rating_label: newAnswer.rating_label,
        is_question_echo: newAnswer.is_question_echo,
        answer_status: isBlankTimedOut
          ? "timed_out"
          : hadCaptureFailure
          ? failureStatus
          : newAnswer.is_question_echo
          ? "question_echo"
          : "evaluated",
        evaluation_reasoning: newAnswer.feedback,
        strengths: newAnswer.strengths,
        missing_concepts: newAnswer.missedPoints,
        improvement_suggestions: newAnswer.improvements,
        reference_answer: newAnswer.reference_answer,
      };
      const previewPayload = {
        questionNumber: 1,
        questionText: qToSubmit.questionText || qToSubmit.question,
        category: qToSubmit.questionType || "technical",
        candidateAnswer: newAnswer.candidateTranscript,
        sessionId: session.id,
        evaluation: evalObj,
      };
      setQ1PreviewData(previewPayload);
      if (session.id) {
        try {
          sessionStorage.setItem(
            `prepspaces_q1_preview_${session.id}`,
            JSON.stringify({ previewData: previewPayload, pausedAt: Date.now() })
          );
        } catch {}
      }
      savePendingGuestInterview({
        sessionId: session.id,
        guestId: session.candidateId || getOrCreateGuestSessionId(),
        guestToken: getGuestSessionToken(session.id),
        session: {
          ...session,
          currentQuestionIndex: 1,
          answers: finalAccumulatedAnswers,
          guestAuthRequired: true,
        },
        answers: finalAccumulatedAnswers,
        q1Feedback: previewPayload,
        targetMaxQuestions: session.maxQuestions || DEFAULT_SESSION_QUESTIONS,
        courseId: session.courseId,
        moduleId: session.moduleId,
      });
      setSession((prev) => ({
        ...prev,
        currentQuestionIndex: 1,
        activeFollowUp: null,
        guestAuthRequired: true,
        answers: finalAccumulatedAnswers,
      }));
      stopQuestionAudio(false);
      stopListening(false);
      exitFullscreen().catch(() => {});
      setActiveTab("q1_preview");
      return;
    }

    const normalizedSyncSess = syncData?.session
      ? normalizeClientSessionWithBlueprint(
          {
            ...syncData.session,
            extended: Boolean(session.extended || syncData.session.extended),
            sprintMilestoneReached: Boolean(session.sprintMilestoneReached || syncData.session.sprintMilestoneReached),
          },
          session.experienceLevel || selectedExperienceRef.current,
          session.questions
        )
      : null;

    // 4B. Live Dynamic Follow-up returned by backend coordinator (slotted or legacy)
    if (syncData?.nextQuestion?.isFollowUp) {
      const followUpQ = syncData.nextQuestion;
      const isSlotted = Boolean(followUpQ.isSlottedFollowUp);
      const nextFollowIdx = isSlotted ? currentIdx + 1 : currentIdx;
      const nextQList = [...(normalizedSyncSess?.questions || session.questions || [])];
      if (isSlotted) nextQList[nextFollowIdx] = followUpQ;
      const freshDeadline = followUpQ.questionExpiresAt || (Date.now() + QUESTION_WINDOW_SECONDS * 1000);
      initQuestionDeadline(session.id, nextFollowIdx, followUpQ.id, freshDeadline);

      setSession((prev) => ({
        ...(normalizedSyncSess || prev),
        questions: nextQList,
        currentQuestionIndex: nextFollowIdx,
        activeFollowUp: isSlotted ? null : followUpQ,
        questionStartedAt: Date.now(),
        questionExpiresAt: freshDeadline,
        followUpsAskedCount: normalizedSyncSess?.followUpsAskedCount ?? ((prev?.followUpsAskedCount || 0) + 1),
        answers: finalAccumulatedAnswers,
      }));
      setCurrentQuestion(followUpQ);
      if (textOnlyModeRef.current) {
        updateTurnState("USER_LISTENING");
        return;
      }
      if (micEnabledRef.current) {
        updateTurnState("USER_LISTENING");
        startListening();
      } else {
        updateTurnState("MUTED");
      }
      return;
    }

    // Check 3-question sprint milestone with level-specific "Keep going" option
    const updatedServerQuestions =
      Array.isArray(normalizedSyncSess?.questions) && normalizedSyncSess.questions.length > 0
        ? normalizedSyncSess.questions
        : session.questions;
    const effectiveLevelTotal =
      normalizedSyncSess?.levelTotalQuestions || levelTotalQuestions;

    if (
      !isGuestUser &&
      !session.extended &&
      currentIdx + 1 === DEFAULT_SESSION_QUESTIONS &&
      maxQuestions === DEFAULT_SESSION_QUESTIONS &&
      effectiveLevelTotal > DEFAULT_SESSION_QUESTIONS
    ) {
      setSession((prev) =>
        prev
          ? {
              ...prev,
              questions: updatedServerQuestions,
              levelTotalQuestions: effectiveLevelTotal,
              sprintMilestoneReached: true,
              currentQuestionIndex: DEFAULT_SESSION_QUESTIONS,
              activeFollowUp: null,
              answers: finalAccumulatedAnswers,
            }
          : prev
      );
      stopListening(true);
      stopQuestionAudio(false);
      await exitFullscreen();
      setActiveTab("milestone");
      return;
    }

    // 4C. Final question completed
    if (isFinalQuestion) {
      setSession((prev) => ({
        ...prev,
        questions: updatedServerQuestions,
        activeFollowUp: null,
        answers: finalAccumulatedAnswers,
      }));
      handleEndInterview("MAX_QUESTIONS_REACHED", finalAccumulatedAnswers, syncData?.report || null);
      return;
    }

    // 5. Advance to freshly selected next slot and start fresh 60s window
    const nextIdx = currentIdx + 1;
    const askedTextSet = new Set(
      [...finalAccumulatedAnswers.map((a) => a.questionText), qToSubmit.questionText, qToSubmit.question]
        .filter(Boolean)
        .map((t) => t.toLowerCase().trim())
    );
    const serverNextQ =
      syncData?.nextQuestion &&
      !askedTextSet.has(String(syncData.nextQuestion.questionText || syncData.nextQuestion.question || "").toLowerCase().trim())
        ? syncData.nextQuestion
        : null;

    const fallbackSlotQ =
      updatedServerQuestions.find(
        (q, idx) =>
          idx >= nextIdx &&
          !askedTextSet.has(String(q?.questionText || q?.question || "").toLowerCase().trim())
      ) || updatedServerQuestions[nextIdx];

    const nextQ = serverNextQ || fallbackSlotQ;

    if (!nextQ) {
      setSession((prev) => ({
        ...prev,
        activeFollowUp: null,
        answers: finalAccumulatedAnswers,
      }));
      handleEndInterview("MAX_QUESTIONS_REACHED", finalAccumulatedAnswers);
      return;
    }

    const freshDeadline = nextQ.questionExpiresAt || (Date.now() + QUESTION_WINDOW_SECONDS * 1000);
    initQuestionDeadline(session.id, nextIdx, nextQ.id, freshDeadline);

    const mergedQuestions = [...(updatedServerQuestions || [])];
    mergedQuestions[nextIdx] = nextQ;

    setSession((prev) => ({
      ...prev,
      questions: mergedQuestions,
      currentQuestionIndex: nextIdx,
      activeFollowUp: null,
      questionStartedAt: Date.now(),
      questionExpiresAt: freshDeadline,
      answers: finalAccumulatedAnswers,
    }));
    setCurrentQuestion(nextQ);

    if (textOnlyModeRef.current) {
      updateTurnState("USER_LISTENING");
      return;
    }

    if (micEnabledRef.current) {
      updateTurnState("USER_LISTENING");
      startListening();
    } else {
      updateTurnState("MUTED");
    }
  };
  handleSubmitAnswerRef.current = handleSubmitAnswer;

  const handleRetake = () => {
    if (session?.id) {
      try {
        sessionStorage.removeItem(`prepspaces_q1_preview_${session.id}`);
      } catch {}
    }
    setQ1PreviewData(null);
    answersRef.current = [];
    inFlightAnswerSyncsRef.current = [];
    transcriptionFailureRef.current = false;
    isEndingRef.current = false;
    currentQuestionTokenRef.current += 1;
    recognitionTokenRef.current = currentQuestionTokenRef.current;
    stopQuestionAudio(false);
    stopListening(true);
    exitFullscreen();
    if (session?.id) {
      sessionStorage.removeItem(`prepspaces_interview_start_${session.id}`);
    }
    if (finalReport?.interview_id) {
      SESSION_REPORT_MEMORY_CACHE.delete(finalReport.interview_id);
      SESSION_STUDIO_MEMORY_CACHE.delete(finalReport.interview_id);
    }
    sessionStorage.removeItem("prepspaces_last_interview_report");
    localStorage.removeItem("prepwise_interview_session_id");
    clearPendingGuestInterview();
    setGuestGateFeedback(null);
    setGuestQuotaError("");
    setFinalReport(null);
    setReportError(null);
    setReportStudio({ rewrites: {}, retries: {} });
    setActiveTab("preflight");
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    questionDeadlineRef.current = null;
    questionStartRef.current = null;
    timeoutHandledForQuestionRef.current.clear();
    submissionKeyByQuestionRef.current.clear();
    setTimeRemaining(QUESTION_WINDOW_SECONDS);
    setMinSubmitRemaining(MIN_RESPONSE_SECONDS);
    setSubmitValidationNotice("");
    setLockedQuestionKey(null);
    initLockRef.current = { key: "", ts: 0, promise: null };
    navigate("/interview", { replace: true });
    initializeSession();
  };

  const handleRetrySynthesis = async () => {
    const id = finalReport?.interview_id;
    if (!id || String(id).startsWith("local_") || retryingSynthesis) return;
    setRetryingSynthesis(true);
    setRetryError(null);
    try {
      const res = await fetch(`${API_URL}/api/interviews/${encodeURIComponent(id)}/report/retry`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (data.report) {
        SESSION_REPORT_MEMORY_CACHE.set(id, data.report);
        setFinalReport(data.report);
      }
      if (res.status === 202 && data.message) {
        setRetryError(data.message);
      } else if (!res.ok) {
        setRetryError(data.message || "Unable to retry summary right now.");
      }
    } catch (err) {
      setRetryError(err?.message || "Network error retrying AI summary.");
    } finally {
      setRetryingSynthesis(false);
    }
  };

  const handleRequestRewrite = async (questionId) => {
    const id = finalReport?.interview_id;
    if (!id || String(id).startsWith("local_")) {
      throw new Error("On-demand AI rewrite requires a completed backend interview session.");
    }
    const res = await fetch(`${API_URL}/api/interviews/${encodeURIComponent(id)}/studio/rewrite`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ questionId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.rewrite) {
      throw new Error(data.message || "Could not generate rewrite right now.");
    }
    setReportStudio((prev) => {
      const nextStudio = {
        ...prev,
        rewrites: {
          ...(prev?.rewrites || {}),
          [questionId]: data.rewrite,
        },
      };
      SESSION_STUDIO_MEMORY_CACHE.set(id, nextStudio);
      return nextStudio;
    });
    return data.rewrite;
  };

  const handleSubmitPractice = async (questionId, transcriptText, inputMode = "typed") => {
    const id = finalReport?.interview_id;
    if (!id || String(id).startsWith("local_")) {
      throw new Error("Practice re-evaluation requires a completed backend interview session.");
    }
    const res = await fetch(`${API_URL}/api/interviews/${encodeURIComponent(id)}/studio/retry`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        questionId,
        transcript: transcriptText,
        inputMode,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attempt) {
      throw new Error(data.message || "Could not evaluate practice attempt right now.");
    }
    setReportStudio((prev) => {
      const nextStudio = {
        ...prev,
        retries: {
          ...(prev?.retries || {}),
          [questionId]: data.allAttemptsForQuestion || [
            data.attempt,
            ...((prev?.retries?.[questionId] || [])),
          ],
        },
      };
      SESSION_STUDIO_MEMORY_CACHE.set(id, nextStudio);
      return nextStudio;
    });
    return data.attempt;
  };

  const handleSelectPastReport = async (interviewId) => {
    if (!interviewId) return;
    navigate(`/interview/results?id=${encodeURIComponent(interviewId)}`);
    await loadPersistedReport(interviewId);
  };

  // Render inline Google Sign-In button when at Guest Q1 gate or Quota Limit notice
  useEffect(() => {
    const shouldRenderGoogle = activeTab === "guest_gate" || Boolean(guestQuotaError);
    if (!shouldRenderGoogle || !auth?.gsiLoaded || !googleGateRef.current) return;
    setInlineAuthError("");
    googleGateRef.current.innerHTML = "";
    auth.renderGoogleButton(googleGateRef.current, {
      onSuccess: async (authData) => {
        setInlineAuthError("");
        const authToken = authData?.token || getStoredToken();
        const pending = getPendingGuestInterview();
        const currentSess = activeSessionRef.current || pending?.session;
        let resolvedSession = currentSess;

        if (currentSess?.id && !String(currentSess.id).startsWith("local_") && authToken) {
          try {
            const inlineGuestToken = getGuestSessionToken(currentSess.id) || pending?.guestToken || "";
            const res = await fetch(`${API_URL}/api/interviews/merge-guest`, {
              method: "POST",
              credentials: "include",
              headers: {
                ...buildTokenAuthHeaders(authToken, { "Content-Type": "application/json" }),
                "x-guest-session-id": String(currentSess.candidateId || getOrCreateGuestSessionId()),
                "x-device-id": String(getOrCreateGuestDeviceId()),
                ...(inlineGuestToken ? { "x-guest-session-token": inlineGuestToken } : {}),
              },
              body: JSON.stringify({
                sessionId: currentSess.id,
                guestId: currentSess.candidateId || getOrCreateGuestSessionId(),
                guestToken: inlineGuestToken || undefined,
                clientAnswers: answersRef.current?.length ? answersRef.current : (pending?.answers || []),
                targetMaxQuestions: currentSess.maxQuestions || DEFAULT_SESSION_QUESTIONS,
              }),
            });
            if (res.ok) {
              const mergeData = await res.json();
              if (mergeData.session) {
                resolvedSession = mergeData.session;
              }
            }
          } catch (mergeErr) {
            console.warn("[InterviewRoom] Inline guest merge notice:", mergeErr);
          }
        }

        clearPendingGuestInterview();
        if (resolvedSession?.id) {
          try {
            sessionStorage.removeItem(`prepspaces_q1_preview_${resolvedSession.id}`);
          } catch {}
        }
        setQ1PreviewData(null);
        setGuestQuotaError("");
        setGuestGateFeedback(null);

        if (guestQuotaError && !resolvedSession) {
          initializeSession(selectedCourseRef.current, selectedModuleRef.current, selectedLevelRef.current);
          return;
        }

        if (resolvedSession) {
          const normalizedResolved = normalizeClientSessionWithBlueprint(
            resolvedSession,
            selectedExperienceRef.current,
            activeSessionRef.current?.questions || pending?.session?.questions
          );
          const nextIdx = Math.max(1, answersRef.current?.length || normalizedResolved.currentQuestionIndex || 1);
          const nextQ =
            normalizedResolved.questions?.[nextIdx] ||
            normalizedResolved.questions?.[1] ||
            normalizedResolved.questions?.[0] ||
            FALLBACK_AI_QUESTION;
          const resumedSession = {
            ...normalizedResolved,
            status: "ACTIVE",
            currentQuestionIndex: nextIdx,
            guestAuthRequired: false,
            startedAt: normalizedResolved.startedAt || Date.now(),
            questionStartedAt: Date.now(),
            questionExpiresAt: Date.now() + QUESTION_WINDOW_SECONDS * 1000,
          };
          localStorage.setItem("prepwise_interview_session_id", resumedSession.id);
          initQuestionDeadline(resumedSession.id, nextIdx, nextQ?.id || nextIdx, resumedSession.questionExpiresAt);
          setSession(resumedSession);
          setCurrentQuestion(nextQ);
          setActiveTab("interview");
          if (!textOnlyModeRef.current && micEnabledRef.current) {
            updateTurnState("USER_LISTENING");
            startListening();
          } else {
            updateTurnState(textOnlyModeRef.current ? "USER_LISTENING" : "MUTED");
          }
        }
      },
      onError: (err) => {
        setInlineAuthError(err?.message || "Google sign-in failed. Please try again.");
      },
    });
  }, [activeTab, guestQuotaError, auth?.gsiLoaded, auth?.renderGoogleButton, initializeSession, updateTurnState]);

  useEffect(() => {
    if (!lockedQuestionKey || !session || session.status !== "ACTIVE" || activeTab !== "interview" || !currentQuestion || isEndingRef.current) {
      return;
    }
    const qIdx = session.currentQuestionIndex || 0;
    const qId = currentQuestion.id || qIdx;
    const expectedKey = `${session.id}::${qIdx}::${qId}`;
    if (lockedQuestionKey !== expectedKey || timeoutHandledForQuestionRef.current.has(expectedKey)) {
      return;
    }
    timeoutHandledForQuestionRef.current.add(expectedKey);
    const t = setTimeout(() => {
      handleSubmitAnswerRef.current?.({ timedOutAuto: true });
    }, 250);
    return () => clearTimeout(t);
  }, [lockedQuestionKey, session?.id, session?.status, session?.currentQuestionIndex, currentQuestion?.id, activeTab]);

  useEffect(() => {
    if (!submitValidationNotice) return;
    if (activeTab !== "interview") {
      setSubmitValidationNotice("");
      return;
    }
    const wc = [transcript.trim(), interimTranscript.trim(), finalTranscriptRef.current.trim()]
      .filter(Boolean)
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length;
    if (wc >= 3 || transcriptionFailureRef.current || (micEnabledRef.current && Boolean(micError))) {
      setSubmitValidationNotice("");
    }
  }, [submitValidationNotice, transcript, interimTranscript, micError, activeTab]);

  /* =========================================================
     RENDER: PROGRESSIVE Q1 FEEDBACK PREVIEW
  ========================================================= */
  if (activeTab === "q1_preview" && q1PreviewData) {
    return (
      <Q1FeedbackPreviewCard
        previewData={q1PreviewData}
        courseTitle={session?.courseTitle || currentCourse?.title || "Mock Interview"}
        isAuthenticated={Boolean(auth?.isAuthenticated)}
        totalQuestions={
          session?.levelTotalQuestions ||
          getExperienceBlueprint(session?.experienceLevel || selectedExperience).totalQuestions ||
          session?.maxQuestions ||
          DEFAULT_SESSION_QUESTIONS
        }
        onContinueToNext={handleContinueFromQ1Preview}
        onSignIn={() =>
          navigate("/login", {
            state: { from: `${location.pathname}${location.search}` },
          })
        }
        onRegister={() =>
          navigate("/register", {
            state: { from: `${location.pathname}${location.search}` },
          })
        }
      />
    );
  }

  /* =========================================================
     RENDER: FIVE-SECTION INTERACTIVE AI INTERVIEW REPORT
  ========================================================= */
  if (isResultsRoute || activeTab === "report") {
    const isFeedbackLocked =
      Boolean(pendingInterviewFeedbackId) &&
      !reportLoading &&
      !reportError &&
      Boolean(finalReport);

    if (isFeedbackLocked) {
      return (
        <div className="min-h-screen bg-[#f6f4ee] text-zinc-900 font-sans">
          <header className="sticky top-0 z-30 bg-[#faf8f4]/95 backdrop-blur-md border-b border-[#e7e3da]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => goBack("/dashboard")}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#e7e3da] hover:border-zinc-400 text-xs sm:text-sm font-medium text-zinc-700 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#f97316] flex items-center justify-center text-white text-xs font-extrabold shrink-0">
                    P
                  </div>
                  <span className="font-bold text-sm sm:text-base text-zinc-900 block truncate">
                    PrepSpaces Interview Report
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-zinc-900 hover:bg-[#f97316] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">New Interview</span>
                  <span className="sm:hidden">New</span>
                </button>
                {Boolean(auth?.isAuthenticated) && (
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#e7e3da] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
                    title="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
            <div className="bg-white rounded-3xl border border-[#e7e3da] shadow-sm p-6 sm:p-10 text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#18181b] text-[#f97316] shadow-xs">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#ea580c]">
                  PrepSpaces Voice • Feedback Required
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#18181b] tracking-tight">
                  Your Interview Report Is Ready
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  Please share quick feedback on your interview experience to unlock your full AI interview report, question evaluations, and study plan.
                </p>
              </div>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openFeedback({
                      category: "AI Interview experience",
                      entryPoint: "interview_completion_compulsory",
                      required: true,
                      interviewId: pendingInterviewFeedbackId,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] focus-visible:ring-offset-2 transition cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  <span>Share Feedback to Unlock Report</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      );
    }

    return (
      <>
        <InterviewReportShell
          report={finalReport}
          studio={reportStudio}
          pastReports={pastReports}
          loading={reportLoading}
          error={reportError}
          isAuthenticated={Boolean(auth?.isAuthenticated)}
          onSelectPastReport={handleSelectPastReport}
          onRetrySynthesis={handleRetrySynthesis}
          isRetryingSynthesis={retryingSynthesis}
          retryError={retryError}
          onRequestRewrite={handleRequestRewrite}
          onSubmitPractice={handleSubmitPractice}
          onStartNewInterview={handleRetake}
          onBack={() => goBack("/dashboard")}
          onLogout={() => logout()}
        />
        <div className="bg-[#f6f4ee] px-4 sm:px-6 pb-10">
          <div className="max-w-6xl mx-auto">
            <FeedbackInvitationBanner
              contextKey="interview_report"
              category="AI Interview experience"
              entryPoint="interview_report"
              title="How was this AI interview?"
              description="Tell us what worked well or what we should improve in the interview experience or report."
              ctaLabel="Give Interview Feedback"
            />
          </div>
        </div>
      </>
    );
  }

  /* =========================================================
     RENDER: GUEST Q1 TRIAL FEEDBACK & GOOGLE SIGN-IN GATE
  ========================================================= */
  if (activeTab === "guest_gate") {
    const q1 = guestGateFeedback || answersRef.current?.[0] || {};
    const q1Score = q1.rating ?? q1.score ?? 0;
    const strengths =
      Array.isArray(q1.strengths) && q1.strengths.length > 0
        ? q1.strengths
        : Array.isArray(q1.coveredPoints) && q1.coveredPoints.length > 0
        ? q1.coveredPoints
        : ["Clear attempt on Question 1 — structured full multi-question scoring unlocks after sign-in."];
    const improvements =
      Array.isArray(q1.improvements) && q1.improvements.length > 0
        ? q1.improvements
        : Array.isArray(q1.missedPoints) && q1.missedPoints.length > 0
        ? q1.missedPoints
        : [q1.feedback || "Add concrete architecture trade-offs and edge-case details in your next answer."];

    return (
      <div className="min-h-screen bg-[#f6f4ee] px-3 sm:px-4 py-5 sm:py-8 text-[#18181b] md:px-12 selection:bg-[#f97316] selection:text-white">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/learning"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs"
            >
              <ArrowLeft size={15} />
              <span>Browse courses</span>
            </Link>
            <Logo size="xs" suffix="Trial Report" />
          </div>

          <div className="rounded-3xl border border-[#e7e3da] bg-white p-5 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#e7e3da] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 size={12} />
                  <span>Question 1 Feedback Preview</span>
                </span>
                <h1 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#18181b]">
                  Great start — here is your Question 1 summary
                </h1>
              </div>

              <div className="rounded-2xl border border-orange-200 bg-orange-50/70 px-5 py-3 text-center shrink-0">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Q1 Score
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[#ea580c]">
                  {q1.score_100 ?? Math.round(((q1.rating_0_4 ?? q1Score) / 4) * 100)}
                </span>
                <span className="font-mono text-xs font-semibold text-stone-500"> / 100</span>
              </div>
            </div>

            {q1.questionText && (
              <div className="rounded-2xl border border-stone-200 bg-[#faf8f4] p-4 space-y-1.5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Question 1
                </p>
                <p className="text-sm font-bold text-[#18181b]">{q1.questionText}</p>
                {q1.candidateTranscript && (
                  <p className="pt-1.5 text-xs text-stone-600 leading-relaxed">
                    <span className="font-semibold text-stone-800">Your answer: </span>
                    {q1.candidateTranscript}
                  </p>
                )}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Strengths Detected
                </p>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {strengths.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900">
                  What to Improve
                </p>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {improvements.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Sparkles size={14} className="shrink-0 mt-0.5 text-[#ea580c]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {q1.expectedAnswer && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-700 leading-relaxed">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                  Expected Technical Focus
                </span>
                {q1.expectedAnswer}
              </div>
            )}

            {/* Primary Sign-In Gate */}
            <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50/90 via-white to-amber-50/50 p-5 sm:p-6 text-center space-y-4">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#18181b]">
                  Sign in with Google to save the full report and continue.
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 max-w-lg mx-auto">
                  Your Question 1 answer is saved right now. Sign in once to merge this session into your account and continue to Questions 2 and 3.
                </p>
              </div>

              {inlineAuthError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {inlineAuthError}
                </div>
              )}

              <div ref={googleGateRef} className="min-h-[46px] flex justify-center items-center" />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <Link
                  to="/login"
                  state={{ from: "/interview?resumeGuest=1" }}
                  onClick={() => saveAuthReturnTarget("/interview?resumeGuest=1")}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#e7e3da] bg-white px-5 py-2.5 text-xs font-bold text-stone-800 hover:border-orange-300 hover:text-[#ea580c] transition shadow-2xs"
                >
                  <User size={14} />
                  <span>Continue with Email or Sign In</span>
                </Link>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-stone-500 hover:text-stone-800 transition cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Restart with another track</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     RENDER: 3-QUESTION SPRINT MILESTONE ("Keep going" Option)
  ========================================================= */
  if (activeTab === "milestone") {
    const milestoneLevelTotal =
      session?.levelTotalQuestions ||
      getExperienceBlueprint(session?.experienceLevel || selectedExperience).totalQuestions ||
      DEFAULT_SESSION_QUESTIONS;
    const remainingQuestionsCount = Math.max(
      1,
      milestoneLevelTotal - (session?.maxQuestions || DEFAULT_SESSION_QUESTIONS)
    );
    return (
      <div className="min-h-screen bg-[#f6f4ee] px-3 sm:px-4 py-8 text-[#18181b] md:px-12 flex items-center justify-center">
        <div className="w-full max-w-xl rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            <Award size={14} />
            <span>Sprint Milestone</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181b]">
            3-Question Sprint Complete
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-md mx-auto">
            You completed {answersRef.current.length} of {milestoneLevelTotal} questions on{" "}
            <span className="font-semibold text-stone-800">{currentCourse.title}</span>. View your detailed report right now, or keep going for the remaining {remainingQuestionsCount} {remainingQuestionsCount === 1 ? "question" : "questions"}.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleEndInterview("MAX_QUESTIONS_REACHED", answersRef.current)}
              className="flex min-h-[48px] w-full sm:w-auto flex-1 items-center justify-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition cursor-pointer"
            >
              <span>Finish &amp; View Report</span>
              <ChevronRight size={17} />
            </button>
            <button
              type="button"
              onClick={handleKeepGoing}
              className="flex min-h-[48px] w-full sm:w-auto flex-1 items-center justify-center gap-2 rounded-2xl border border-[#e7e3da] bg-[#faf8f4] hover:border-orange-300 px-6 py-3 text-sm font-bold text-stone-800 transition cursor-pointer"
            >
              <Sparkles size={16} className="text-[#ea580c]" />
              <span>Keep going (+{remainingQuestionsCount} {remainingQuestionsCount === 1 ? "question" : "questions"})</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     RENDER: PREFLIGHT / 2-TAP SETUP SCREEN (NO AUTO PERMISSION PROMPT)
  ========================================================= */
  if (activeTab === "preflight") {
    const levelOptions = EXPERIENCE_LEVELS;

    const handleCategorySelect = (newCourseId, overrideCompanyId = null) => {
      const targetCompany = newCourseId === "company-specific" ? (overrideCompanyId || selectedCompany) : null;
      const targetCourse = getCourseById(newCourseId, targetCompany);
      if (!targetCourse) return;
      setSelectedCourse(newCourseId);
      if (targetCompany) setSelectedCompany(targetCompany);
      setSelectedModule("all");
      setSelectedSubtopic("all");
      setSelectedRole("");
      setSelectedRound("all");
      initializeSession(newCourseId, "all", selectedLevel, {
        companyId: targetCompany,
        subtopicId: "all",
        role: "",
        interviewRound: "all",
      });
    };

    return (
      <div className="min-h-screen bg-[#f6f4ee] px-3 sm:px-4 py-4 sm:py-8 text-[#18181b] md:px-12 selection:bg-[#f97316] selection:text-white">
        <div className="relative z-10 mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-5 sm:mb-8 flex items-center justify-between gap-2">
            <button
              onClick={() => navigate("/")}
              className="flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-xl border border-[#e7e3da] bg-white/80 px-3 sm:px-4 py-2 text-xs font-semibold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-sm backdrop-blur-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>Back<span className="hidden min-[420px]:inline"> to Overview</span></span>
            </button>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {auth?.isAuthenticated ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    logout();
                  }}
                  title="Log Out"
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-[#e7e3da] bg-white/90 px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                >
                  <LogOut size={13} />
                  <span>Log Out</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: `${location.pathname}${location.search}` }}
                  onClick={() => saveAuthReturnTarget(`${location.pathname}${location.search}`)}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/90 px-3 py-1.5 sm:py-2 text-xs font-semibold text-[#ea580c] hover:bg-orange-100 transition shadow-2xs whitespace-nowrap shrink-0"
                >
                  <User size={13} />
                  <span>Sign In</span>
                </Link>
              )}
              <Logo size="sm" suffix="Interview" />
            </div>
          </div>

          {resumableSession && (
            <div className="mb-6 rounded-3xl border border-orange-200 bg-orange-50/80 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#ea580c]">
                  In-Progress Session Saved
                </p>
                <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#18181b]">
                  Continue your {resumableSession.track || resumableSession.role || "AI Interview"} session (Question {Math.min((resumableSession.currentQuestionIndex || 0) + 1, resumableSession.levelTotalQuestions || resumableSession.maxQuestions || DEFAULT_SESSION_QUESTIONS)} of {resumableSession.levelTotalQuestions || resumableSession.maxQuestions || DEFAULT_SESSION_QUESTIONS})?
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const sess = resumableSession;
                    unlockSpeechAndAudio();
                    if (!textOnlyModeRef.current) {
                      const liveCheck = hasLiveMediaStream(streamRef.current);
                      if (!liveCheck.hasLiveVideo || !liveCheck.hasLiveAudio) {
                        const ok = await startCamera();
                        if (!ok) return;
                      }
                    }
                    const qIdx = sess.currentQuestionIndex || 0;
                    const qList = Array.isArray(sess.questions) && sess.questions.length > 0 ? sess.questions : [FALLBACK_AI_QUESTION];
                    const nextQ = qList[qIdx] || qList[0] || FALLBACK_AI_QUESTION;
                    localStorage.setItem("prepwise_interview_session_id", sess.id);
                    answersRef.current = sess.answers || [];
                    setResumableSession(null);
                    setSession({ ...sess, questions: qList });
                    setCurrentQuestion(nextQ);
                    if (sess.sprintMilestoneReached && !sess.extended && (sess.levelTotalQuestions || 0) > (sess.maxQuestions || DEFAULT_SESSION_QUESTIONS)) {
                      setActiveTab("milestone");
                      return;
                    }
                    initQuestionDeadline(sess.id, qIdx, nextQ?.id || qIdx, nextQ?.questionExpiresAt || sess.questionExpiresAt);
                    setActiveTab("interview");
                    if (!textOnlyModeRef.current && micEnabledRef.current) {
                      updateTurnState("USER_LISTENING");
                      startListening();
                    } else {
                      updateTurnState(textOnlyModeRef.current ? "USER_LISTENING" : "MUTED");
                      stopListening(false);
                    }
                  }}
                  className="min-h-[40px] rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  Resume Session
                </button>
                <button
                  type="button"
                  onClick={() => setResumableSession(null)}
                  className="min-h-[40px] rounded-xl border border-[#e7e3da] bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 transition cursor-pointer"
                >
                  Start Fresh
                </button>
              </div>
            </div>
          )}

          {guestQuotaError && (
            <div className="mb-6 rounded-3xl border-2 border-amber-300 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="shrink-0 mt-0.5 text-amber-600" />
                <div className="space-y-1">
                  <h2 className="text-base font-extrabold text-[#18181b]">
                    Guest Trial Quota Reached
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{guestQuotaError}</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div ref={googleGateRef} className="min-h-[44px]" />
                <Link
                  to="/login"
                  state={{ from: location.pathname + location.search }}
                  onClick={() => saveAuthReturnTarget(location.pathname + location.search)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition"
                >
                  <span>Sign in with Google or Email</span>
                  <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5 sm:gap-8 items-start">
            {/* Left Panel: Mode Explanation, Microphone Privacy Notice & Optional Camera Preview */}
            <div className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-7 shadow-sm space-y-5">
              {textOnlyMode ? (
                <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#ea580c] border border-orange-200 shadow-2xs">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#18181b]">Text-Only Mode Selected</p>
                      <p className="text-xs text-stone-600">No microphone or camera permission needed</p>
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Read each interview question and type your response directly. Instant rubric grading works identically without audio or fullscreen requirements.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTextOnlyMode(false)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#ea580c] transition cursor-pointer"
                  >
                    <Mic size={14} />
                    <span>Switch back to Voice Mode</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Pre-permission microphone explanation BEFORE browser prompt */}
                  <div className="rounded-2xl border border-stone-200 bg-[#faf8f4] p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#ea580c]">
                        <Mic size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-[#18181b]">
                          Voice/Video: Camera &amp; Mic Required
                        </p>
                        <p className="text-[11px] text-stone-500 font-medium">
                          Validated only for Voice/Video — Text Mode needs no camera or mic
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      A working camera and microphone are required to simulate real technical interviews. Media stays live in your browser session and raw audio or video is not stored persistently.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                      <span className={`rounded-lg px-2.5 py-1 border ${micReady ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                        {micReady ? "Mic Ready" : "Mic Required"}
                      </span>
                      <span className={`rounded-lg px-2.5 py-1 border ${cameraReady ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                        {cameraReady ? "Camera Ready" : "Camera Required"}
                      </span>
                    </div>
                  </div>

                  {/* Required Camera Preview */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] shadow-lg">
                    <video
                      ref={setCameraVideoNode}
                      autoPlay
                      muted
                      playsInline
                      onLoadedMetadata={(e) => e.target.play().catch(() => {})}
                      className="h-full w-full object-cover scale-x-[-1]"
                    />
                    {!cameraReady && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#18181b]/90 p-4 text-center text-white">
                        <div className="space-y-2">
                          <Video size={26} className="mx-auto text-[#f97316]" />
                          <p className="text-xs font-semibold">
                            {cameraError || "Click Allow Camera & Mic below to validate both devices."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!textOnlyMode && (permissionError || micError || cameraError) && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <p className="font-bold">Camera &amp; Microphone Required</p>
                      <p className="mt-1 leading-relaxed">{permissionError || micError || cameraError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startCamera()}
                      className="min-h-[44px] rounded-xl bg-[#f97316] px-4 py-2 text-xs font-bold text-white hover:bg-[#ea580c] transition cursor-pointer"
                    >
                      Retry Camera &amp; Mic Check
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-1 text-xs font-medium text-stone-700 border-t border-stone-100">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-[#ea580c] shrink-0" />
                  <span>Default sprint: 3 questions (3 min) with Keep going option</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-[#ea580c] shrink-0" />
                  <span>Instant Question 1 feedback preview before signing in</span>
                </div>
              </div>
            </div>

            {/* Right Panel: Short 2-Tap Setup & Dual Mode Launch */}
            <div className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-sm">
              <div className="inline-flex items-center gap-2 rounded-lg bg-orange-50 border border-orange-200 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ea580c] mb-3.5">
                <BookOpen size={13} />
                <span>{currentCourse.badge || currentCourse.title}</span>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-[#18181b] tracking-tight">
                {currentCourse.title} Mock Interview
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
                {prefill.promptFocusQuestion
                  ? `Focused prompt: "${prefill.promptFocusQuestion}"`
                  : selectedModuleObj?.description || currentCourse.description}
              </p>

              {/* Short Setup */}
              <div className="mt-5 space-y-4">
                {/* Tap 1: Role / Track / Category / Company Selector */}
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 font-mono mb-2">
                    1. Pick Role or Track
                  </span>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {PREPSPACES_COURSES.slice(0, 6).map((course) => {
                      const active = selectedCourse === course.id;
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubtype("all");
                            handleCategorySelect(course.id);
                          }}
                          className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                            active
                              ? "border-[#f97316] bg-orange-50 text-[#ea580c] shadow-2xs"
                              : "border-stone-200 bg-stone-50/70 text-stone-700 hover:border-orange-300"
                          }`}
                        >
                          {course.title.replace(/\s*&\s*Generative AI$/i, "")}
                        </button>
                      );
                    })}
                  </div>

                  {/* Category Group Filter (+ Company Selector when Company-Specific active) */}
                  <div className={`grid gap-2.5 mb-2.5 ${selectedCourse === "company-specific" ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
                    <div>
                      <label htmlFor="subtype-selector" className="sr-only">
                        Interview Type
                      </label>
                      <select
                        id="subtype-selector"
                        value={selectedSubtype}
                        onChange={(e) => {
                          const nextSubtype = e.target.value;
                          setSelectedSubtype(nextSubtype);
                          if (nextSubtype !== "all") {
                            const firstCat = ALL_INTERVIEW_CATEGORIES.find((c) => c.subtype === nextSubtype);
                            if (firstCat && firstCat.id !== selectedCourse) {
                              handleCategorySelect(firstCat.id);
                            }
                          }
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        <option value="all">All Interview Categories ({ALL_INTERVIEW_CATEGORIES.length})</option>
                        {INTERVIEW_SUBTYPES.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedCourse === "company-specific" && (
                      <div>
                        <label htmlFor="company-selector" className="sr-only">
                          Target Company Simulation
                        </label>
                        <select
                          id="company-selector"
                          value={selectedCompany}
                          onChange={(e) => {
                            const nextComp = e.target.value;
                            setSelectedCompany(nextComp);
                            handleCategorySelect("company-specific", nextComp);
                          }}
                          className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                        >
                          {["Global Tech Companies", "Indian IT Companies", "Indian Product Companies and Startups"].map((grp) => (
                            <optgroup key={grp} label={grp}>
                              {COMPANY_PROFILES.filter((comp) => comp.group === grp).map((comp) => (
                                <option key={comp.id} value={comp.id}>
                                  {comp.name} ({grp.replace(" Companies", "")})
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="course-selector" className="sr-only">
                        All Tracks
                      </label>
                      <select
                        id="course-selector"
                        value={selectedCourse}
                        onChange={(e) => handleCategorySelect(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        {INTERVIEW_SUBTYPES.map((st) => {
                          const groupCats = availableCategories.filter((c) => c.subtype === st.id);
                          if (groupCats.length === 0) return null;
                          return (
                            <optgroup key={st.id} label={st.label}>
                              {groupCats.map((course) => (
                                <option key={course.id} value={course.id}>
                                  {course.title}
                                </option>
                              ))}
                            </optgroup>
                          );
                        })}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="module-selector" className="sr-only">
                        Focus Module
                      </label>
                      <select
                        id="module-selector"
                        value={selectedModule}
                        onChange={(e) => {
                          const newModuleId = e.target.value;
                          setSelectedModule(newModuleId);
                          setSelectedSubtopic("all");
                          initializeSession(selectedCourse, newModuleId, selectedLevel, { subtopicId: "all" });
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        {(currentCourse.modules || []).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Role, Interview Round, Difficulty & Subtopic Refinement */}
                  <div className={`grid gap-2.5 mt-2.5 ${availableSubtopics.length > 0 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
                    <div>
                      <label htmlFor="role-selector" className="sr-only">
                        Target Role
                      </label>
                      <select
                        id="role-selector"
                        value={selectedRole}
                        onChange={(e) => {
                          const nextRole = e.target.value;
                          setSelectedRole(nextRole);
                          setSelectedRound("all");
                          initializeSession(selectedCourse, selectedModule, selectedLevel, {
                            role: nextRole,
                            interviewRound: "all",
                          });
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        <option value="">Role: Auto / Default</option>
                        {availableRoles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="round-selector" className="sr-only">
                        Interview Round
                      </label>
                      <select
                        id="round-selector"
                        value={selectedRound}
                        onChange={(e) => {
                          const nextRound = e.target.value;
                          setSelectedRound(nextRound);
                          initializeSession(selectedCourse, selectedModule, selectedLevel, {
                            interviewRound: nextRound,
                          });
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        <option value="all">Round: All / Mixed</option>
                        {availableRounds.map((rd) => (
                          <option key={rd.id} value={rd.id}>
                            {rd.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="difficulty-selector" className="sr-only">
                        Difficulty
                      </label>
                      <select
                        id="difficulty-selector"
                        value={selectedDifficulty}
                        onChange={(e) => {
                          const nextDiff = e.target.value;
                          setSelectedDifficulty(nextDiff);
                          initializeSession(selectedCourse, selectedModule, selectedLevel, {
                            difficulty: nextDiff,
                          });
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                      >
                        <option value="adaptive">Difficulty: Adaptive</option>
                        {DIFFICULTY_LEVELS.map((d) => (
                          <option key={d.id} value={d.id}>
                            Difficulty: {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {availableSubtopics.length > 0 && (
                      <div>
                        <label htmlFor="subtopic-selector" className="sr-only">
                          Focus Subtopic
                        </label>
                        <select
                          id="subtopic-selector"
                          value={selectedSubtopic}
                          onChange={(e) => {
                            const nextSub = e.target.value;
                            setSelectedSubtopic(nextSub);
                            initializeSession(selectedCourse, selectedModule, selectedLevel, {
                              subtopicId: nextSub,
                            });
                          }}
                          className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white cursor-pointer"
                        >
                          <option value="all">All Subtopics ({availableSubtopics.length})</option>
                          {availableSubtopics.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tap 2: Experience Level */}
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 font-mono mb-2">
                    2. Experience Level
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {levelOptions.map((lvl) => {
                      const active = selectedExperience === lvl.id;
                      const legacyLvl = lvl.legacyId || "mid";
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => {
                            setSelectedExperience(lvl.id);
                            setSelectedLevel(legacyLvl);
                            initializeSession(selectedCourse, selectedModule, legacyLvl, {
                              experienceLevel: lvl.id,
                            });
                          }}
                          className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                            active
                              ? "border-[#f97316] bg-orange-50 text-[#ea580c] ring-1 ring-orange-200"
                              : "border-stone-200 bg-stone-50/60 text-stone-700 hover:border-orange-300"
                          }`}
                        >
                          <span className="block text-xs font-extrabold">{lvl.label}</span>
                          <span className="block text-[10px] text-stone-500">{lvl.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Phase 2: Optional collapsed-by-default Resume + JD Personalization */}
                <ResumeJdPanel
                  apiUrl={API_URL}
                  buildInterviewHeaders={buildInterviewHeaders}
                  role={selectedRole}
                  difficulty={selectedDifficulty}
                  onProfileChange={(nextProfile) => {
                    const active = Boolean(nextProfile);
                    personalizationActiveRef.current = active;
                    answersRef.current = [];
                    setCurrentQuestion(null);
                    initializeSession(selectedCourse, selectedModule, selectedLevel, {
                      usePersonalization: active,
                    });
                  }}
                />
              </div>

              {queueError && (
                <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-bold">Interview Capacity Reached</p>
                    <p className="mt-0.5 leading-relaxed">{queueError}</p>
                  </div>
                </div>
              )}

              {sessionConflictError && (
                <div
                  role="alert"
                  className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-bold">Session Active Elsewhere</p>
                    <p className="mt-0.5 leading-relaxed">{sessionConflictError}</p>
                  </div>
                </div>
              )}

              <div className="mt-5 rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={16} className="shrink-0 mt-0.5 text-[#ea580c]" />
                  <div className="space-y-1 text-[11px] sm:text-xs text-stone-600 leading-relaxed">
                    <p className="font-bold text-[#18181b]">Session Integrity Notice</p>
                    <p>
                      Tab changes, fullscreen exits, and camera/microphone interruptions may be recorded in your session summary. Technical interruptions are separated from navigation events, and raw audio or video is not permanently stored.
                    </p>
                  </div>
                </div>
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={integrityConsent}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setIntegrityConsent(next);
                      integrityConsentRef.current = next;
                      if (next) setIntegrityConsentError("");
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#f97316] focus:ring-[#f97316] accent-[#f97316] cursor-pointer"
                  />
                  <span className="text-[11px] sm:text-xs font-medium text-stone-700 leading-snug">
                    {textOnlyMode
                      ? "Optional: I consent to recording tab-switch events in my interview summary."
                      : "I understand and consent to basic session integrity monitoring during this interview."}
                  </span>
                </label>
                {integrityConsentError && !textOnlyMode && (
                  <p role="alert" className="text-[11px] font-semibold text-amber-800 pl-6">
                    {integrityConsentError}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-5 border-t border-[#e7e3da] space-y-2.5">
                {queueState.isQueued ? (
                  <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-orange-800">
                        <Loader2 size={15} className="animate-spin text-orange-600" />
                        {queueState.admittedConfirmation
                          ? "Slot Confirmed — Starting Interview"
                          : "Waiting for Next Available Slot"}
                      </span>
                      <span className="rounded-md bg-orange-200/80 px-2 py-0.5 text-[11px] font-mono font-bold text-orange-950">
                        {queueState.admittedConfirmation
                          ? "ADMITTED"
                          : `Position #${queueState.position} of ${queueState.total}`}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {queueState.admittedConfirmation
                        ? "You have been admitted! Preparing your interview room now."
                        : `All active interview slots are currently occupied (${queueState.candidatesAhead ?? Math.max(0, (queueState.position || 1) - 1)} candidate(s) ahead of you). You will be admitted automatically the instant an active session finishes.`}
                    </p>
                    <div className="mt-3.5 flex items-center justify-between text-xs text-stone-500 font-mono">
                      <span>
                        {queueState.admittedConfirmation
                          ? "Status: Admitted"
                          : `Ahead: ${queueState.candidatesAhead ?? Math.max(0, (queueState.position || 1) - 1)} · Est. wait: ~${queueState.estimatedWaitSeconds || 45}s`}
                      </span>
                      {!queueState.admittedConfirmation && (
                        <button
                          type="button"
                          onClick={handleLeaveQueue}
                          className="text-xs font-semibold text-stone-600 hover:text-stone-900 underline underline-offset-2 cursor-pointer transition"
                        >
                          Leave Queue
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartInterview({ mode: textOnlyMode ? "text" : "voice" })}
                      disabled={sessionLoading || Boolean(guestQuotaError)}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/20 transition hover:scale-[1.01] active:scale-95 disabled:opacity-50 cursor-pointer"
                    >
                      {sessionLoading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Preparing Session...</span>
                        </>
                      ) : textOnlyMode ? (
                        <>
                          <MessageSquare size={17} />
                          <span>Start Text-Only Interview</span>
                          <ChevronRight size={18} />
                        </>
                      ) : (
                        <>
                          <Video size={17} />
                          <Mic size={17} />
                          <span>{micReady && cameraReady ? "Start Voice/Video Interview" : "Allow Camera & Mic & Start"}</span>
                          <ChevronRight size={18} />
                        </>
                      )}
                    </button>

                    {!textOnlyMode && (
                      <button
                        type="button"
                        onClick={handleStartTextOnlyInterview}
                        disabled={sessionLoading || Boolean(guestQuotaError)}
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#e7e3da] bg-[#faf8f4] hover:border-orange-300 px-5 py-2.5 text-xs font-bold text-stone-700 hover:text-[#ea580c] transition disabled:opacity-50 cursor-pointer"
                      >
                        <MessageSquare size={15} />
                        <span>Start Text Interview (no mic, no camera)</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     RENDER: ACTIVE INTERVIEW SCREEN
  ========================================================= */
  const currentIdx = session?.currentQuestionIndex || 0;
  const maxQuestions = session?.maxQuestions || DEFAULT_SESSION_QUESTIONS;
  const levelTotalQuestions =
    session?.levelTotalQuestions ||
    getExperienceBlueprint(session?.experienceLevel || selectedExperience).totalQuestions ||
    maxQuestions;
  const isFinalQuestion = currentIdx >= maxQuestions - 1;
  const currentDraftWords = [transcript.trim(), interimTranscript.trim(), finalTranscriptRef.current.trim()]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const currentQuestionTimerKey =
    session && currentQuestion
      ? `${session.id}::${session.currentQuestionIndex || 0}::${currentQuestion.id || (session.currentQuestionIndex || 0)}`
      : null;
  const isQuestionLocked = Boolean(
    activeTab === "interview" && ((currentQuestionTimerKey && lockedQuestionKey === currentQuestionTimerKey) || timeRemaining <= 0)
  );
  const isMinTimeLocked = Boolean(
    activeTab === "interview" && currentQuestion && minSubmitRemaining > 0 && !isQuestionLocked
  );
  const canManuallySubmit =
    !isQuestionLocked &&
    !isMinTimeLocked &&
    (currentDraftWords >= 3 ||
      transcriptionFailureRef.current ||
      (micEnabledRef.current && Boolean(micError)));

  return (
    <div className="relative min-h-screen min-h-[100dvh] lg:h-[100dvh] w-full overflow-x-hidden lg:overflow-hidden bg-[#f6f4ee] text-[#18181b] flex flex-col selection:bg-[#f97316] selection:text-white">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed -top-40 left-1/4 h-96 w-96 rounded-full bg-orange-500/[0.04] blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-10 h-80 w-80 rounded-full bg-amber-500/[0.04] blur-[130px]" />

      {/* Header (Compact 58-62px sticky on mobile, fixed/shrink-0 on desktop) */}
      <header className="sticky top-0 lg:relative z-20 h-[58px] sm:h-[62px] shrink-0 border-b border-[#e7e3da] bg-white/95 backdrop-blur-xl px-3 sm:px-4 md:px-6">
        <div className="flex h-full items-center justify-between gap-2">
          <div className="sm:hidden shrink-0">
            <Logo size="xs" />
          </div>
          <div className="hidden sm:block shrink-0">
            <Logo size="sm" />
          </div>

          {/* Center Timer & Session info */}
          <div className="flex items-center gap-2 md:gap-4 min-w-0">
            <div className="hidden md:flex items-center gap-2 rounded-full border border-[#e7e3da] bg-stone-50/80 px-3.5 py-1 shadow-2xs max-w-[200px] xl:max-w-[300px]">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-700 truncate">
                {session?.track || currentQuestion?.topic || "AI Engineering Track"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-orange-200/80 bg-orange-50/60 px-2.5 sm:px-3.5 py-1 text-xs font-semibold text-stone-700 shrink-0 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-[#ea580c]" />
              <span className="font-mono font-bold text-stone-900">{formatTimer(timeRemaining)}</span>
            </div>
          </div>

          {/* Right Mode indicator & Auth control */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div
              className={`hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap shrink-0 ${
                textOnlyMode
                  ? "bg-orange-50 text-[#ea580c] border-orange-200"
                  : isFullscreen
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  textOnlyMode ? "bg-[#f97316]" : isFullscreen ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                }`}
              />
              <span>{textOnlyMode ? "Text-Only Mode" : isFullscreen ? "Full-Screen" : "Voice Mode"}</span>
            </div>

            {auth?.isAuthenticated ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  logout();
                }}
                title="Leave and Log Out"
                className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#e7e3da] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                <LogOut size={13} />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="hidden sm:inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                  Guest Q1 Preview
                </span>
                <Link
                  to="/login"
                  state={{ from: `${location.pathname}${location.search}` }}
                  onClick={() => saveAuthReturnTarget(`${location.pathname}${location.search}`)}
                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#e7e3da] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs whitespace-nowrap shrink-0"
                >
                  <User size={13} />
                  <span>Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {sessionConflictError && (
        <div
          role="alert"
          className="shrink-0 bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-center gap-2"
        >
          <AlertCircle size={14} className="shrink-0 text-amber-700" />
          <span>{sessionConflictError}</span>
        </div>
      )}

      {/* Centralized AI Service Cooldown / Fallback Notification Banner */}
      {serviceCooldownNotice && (
        <div className="relative z-20 border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900 flex items-center justify-center gap-2">
          <AlertCircle size={15} className="shrink-0 text-amber-600 animate-pulse" />
          <span>{serviceCooldownNotice}</span>
          <button
            onClick={() => setServiceCooldownNotice("")}
            className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Text-Only single-column focus or Voice/Camera 50/50 split-screen */}
      <main
        className={`relative z-10 flex-1 lg:min-h-0 w-full lg:overflow-hidden ${
          textOnlyMode ? "mx-auto max-w-4xl flex flex-col px-2 sm:px-6 py-3 sm:py-4" : "grid grid-cols-1 lg:grid-cols-2"
        }`}
      >
        {/* ===================================================
            LEFT PANEL: VOICE STUDIO OR OPTIONAL CAMERA FEED
        =================================================== */}
        {!textOnlyMode && (
          <section className="lg:h-full lg:min-h-0 flex flex-col border-b lg:border-b-0 lg:border-r border-[#e7e3da] bg-[#faf8f4]/40 p-2.5 sm:p-4 lg:p-5 lg:overflow-hidden">
            {includeCameraPreview || cameraEnabled ? (
              <div className="h-[200px] sm:h-[260px] md:h-[300px] lg:h-auto lg:flex-1 lg:min-h-0 relative flex items-center justify-center overflow-hidden rounded-2xl md:rounded-3xl border border-[#27272a] bg-[#18181b] shadow-xl">
                {/* Top Overlay: Camera & Mic Status Badges */}
                <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-2 rounded-xl bg-black/65 px-3 py-1.5 backdrop-blur-md border border-white/10 text-[11px] font-mono text-white">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        cameraEnabled && cameraReady
                          ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/80"
                          : "bg-rose-500"
                      }`}
                    />
                    <span className="font-semibold">
                      {cameraEnabled && cameraReady ? "Camera Active" : "Camera Muted"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-black/65 px-3 py-1.5 backdrop-blur-md border border-white/10 text-[11px] font-mono text-stone-200">
                    <Mic
                      size={13}
                      className={
                        micError
                          ? "text-rose-400"
                          : !micReady
                          ? "text-amber-400"
                          : isPlayingQuestion || turnState === "AI_SPEAKING"
                          ? "text-amber-400 animate-pulse"
                          : micEnabled && turnState === "USER_LISTENING"
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }
                    />
                    <span className={micError ? "text-rose-300 font-semibold" : ""}>
                      {micError
                        ? "Mic Error"
                        : !micReady
                        ? "Mic Disconnected"
                        : isPlayingQuestion || turnState === "AI_SPEAKING"
                        ? "AI Speaking (Mic Paused)"
                        : micEnabled && turnState === "USER_LISTENING"
                        ? "Mic Active"
                        : "Muted"}
                    </span>
                  </div>
                </div>

                {/* Video Viewport */}
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden p-1">
                  <video
                    ref={setCameraVideoNode}
                    autoPlay
                    playsInline
                    muted
                    className="max-h-full max-w-full w-full h-full object-contain scale-x-[-1]"
                  />
                </div>

                {!cameraEnabled && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#18181b]/95 backdrop-blur-md">
                    <div className="text-center text-white p-6">
                      <VideoOff size={42} className="mx-auto text-rose-400 mb-2.5" />
                      <p className="text-sm font-bold">Camera Paused</p>
                      <p className="text-xs text-stone-400 mt-1 max-w-xs">
                        Click the camera button below to turn your video preview back on
                      </p>
                    </div>
                  </div>
                )}

                <div className="absolute bottom-3.5 left-3.5 z-20 rounded-xl bg-black/65 px-3 py-1 backdrop-blur-md text-[11px] font-mono text-stone-300 flex items-center gap-1.5 border border-white/5">
                  <span className={`h-1.5 w-1.5 rounded-full ${cameraEnabled && cameraReady ? "bg-emerald-400" : "bg-rose-400"}`} />
                  <span>You (Candidate)</span>
                </div>
              </div>
            ) : (
              <div className="h-[190px] sm:h-[240px] lg:h-auto lg:flex-1 lg:min-h-0 relative flex flex-col items-center justify-center overflow-hidden rounded-2xl md:rounded-3xl border border-[#e7e3da] bg-white p-6 text-center shadow-sm">
                <div
                  className={`flex h-20 w-20 items-center justify-center rounded-full border-2 transition ${
                    isPlayingQuestion || turnState === "AI_SPEAKING"
                      ? "border-amber-300 bg-amber-50 text-amber-600 animate-pulse"
                      : micEnabled && turnState === "USER_LISTENING"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-600 shadow-md shadow-emerald-500/10"
                      : "border-orange-200 bg-orange-50 text-[#ea580c]"
                  }`}
                >
                  {micEnabled ? <Mic size={34} /> : <MicOff size={34} />}
                </div>
                <p className="mt-4 text-sm font-extrabold text-[#18181b]">
                  {isPlayingQuestion || turnState === "AI_SPEAKING"
                    ? "AI Interviewer is speaking..."
                    : micEnabled && turnState === "USER_LISTENING"
                    ? "Voice-Only Interview Active — Listening"
                    : "Voice-Only Mode (Mic Muted)"}
                </p>
                <p className="mt-1.5 text-xs text-stone-500 max-w-xs leading-relaxed">
                  Camera and microphone are required during the interview.
                </p>
              </div>
            )}

            {/* Centered Media Controls Bar */}
            <div className="shrink-0 pt-3 pb-0.5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {/* Mic Toggle */}
              <button
                onClick={toggleMic}
                title={micEnabled ? "Mute Microphone" : "Start Microphone (Listen to me)"}
                className={`flex min-h-[44px] h-11 w-20 flex-col items-center justify-center rounded-xl border shadow-2xs transition active:scale-95 cursor-pointer ${
                  micEnabled
                    ? "border-[#e7e3da] bg-white text-stone-700 hover:border-orange-300 hover:text-[#f97316]"
                    : "border-orange-300 bg-orange-50/90 text-[#ea580c] ring-2 ring-orange-400/20"
                }`}
              >
                {micEnabled ? <Mic className="h-4 w-4 text-[#ea580c]" /> : <MicOff className="h-4 w-4 text-[#ea580c]" />}
                <span className="mt-0.5 text-[10px] font-bold">{micEnabled ? "Mute" : "Start Mic"}</span>
              </button>

              {/* Camera Toggle (Optional) */}
              <button
                onClick={() => {
                  setIncludeCameraPreview((prev) => !prev);
                  toggleCamera();
                }}
                title={cameraEnabled ? "Turn Camera Off" : "Turn Camera Preview On"}
                className={`flex min-h-[44px] h-11 w-20 flex-col items-center justify-center rounded-xl border shadow-2xs transition active:scale-95 cursor-pointer ${
                  cameraEnabled
                    ? "border-[#e7e3da] bg-white text-stone-700 hover:border-orange-300 hover:text-[#f97316]"
                    : "border-stone-200 bg-white text-stone-600 hover:border-orange-300"
                }`}
              >
                {cameraEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                <span className="mt-0.5 text-[10px] font-bold">{cameraEnabled ? "Camera" : "Cam Off"}</span>
              </button>

              {/* End Interview */}
              <button
                onClick={() => handleEndInterview("USER_ENDED")}
                className="flex min-h-[44px] h-11 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 text-xs font-bold text-rose-600 shadow-2xs transition hover:bg-rose-100 active:scale-95 cursor-pointer"
              >
                <PhoneOff className="h-4 w-4" />
                <span>End</span>
              </button>
            </div>
          </section>
        )}

        {/* ===================================================
            RIGHT PANEL: AI INTERVIEWER WORKSPACE
        =================================================== */}
        <aside
          className={`flex-1 lg:h-full lg:min-h-0 flex flex-col bg-white lg:overflow-hidden ${
            textOnlyMode ? "rounded-3xl border border-[#e7e3da] shadow-sm" : ""
          }`}
        >
          {/* Top Subheader */}
          <div className="shrink-0 border-b border-[#e7e3da] px-4 py-3 sm:px-6 sm:py-3.5 bg-[#faf8f4]/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white shadow-xs shrink-0">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#18181b] truncate">
                    Prepspaces AI Interviewer
                  </h2>
                  {textOnlyMode && (
                    <p className="text-[11px] text-stone-500">
                      Text-Only Mode • No mic or camera active
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {textOnlyMode && (
                  <button
                    type="button"
                    onClick={() => handleEndInterview("USER_ENDED")}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                  >
                    <PhoneOff className="h-3.5 w-3.5" />
                    <span>End</span>
                  </button>
                )}
                <span
                  data-testid="active-question-progress"
                  className="font-mono text-xs font-bold text-[#ea580c] bg-orange-50 border border-orange-200/80 px-3 py-1 rounded-lg shadow-2xs"
                >
                  {currentQuestion?.isFollowUp
                    ? `Follow-Up • Q${Math.min(currentIdx + 1, levelTotalQuestions)} / ${levelTotalQuestions}`
                    : `Q${Math.min(currentIdx + 1, levelTotalQuestions)} / ${levelTotalQuestions}`}
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 lg:min-h-0 lg:overflow-y-auto px-3.5 py-3.5 sm:px-6 sm:py-4 space-y-3.5 sm:space-y-4">
            {currentQuestion ? (
              <>
                {/* Question Details Card */}
                <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4]/60 p-4 sm:p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {currentQuestion.isFollowUp && (
                        <span
                          data-testid="live-followup-badge"
                          className="inline-block rounded-full border border-[#ea580c] bg-[#f97316] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                        >
                          Live Follow-up to Q{Math.min(currentIdx + 1, maxQuestions)}
                        </span>
                      )}
                      <span className="inline-block rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-orange-700">
                        {currentQuestion.topic || currentQuestion.questionType || "AI TECHNICAL"}
                      </span>
                      {currentQuestion.difficulty && (
                        <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                          currentQuestion.difficulty === "hard"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : currentQuestion.difficulty === "medium"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                          {currentQuestion.difficulty}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      data-testid="listen-question-btn"
                      onClick={playQuestionAudio}
                      aria-busy={ttsStatus === "loading"}
                      aria-disabled={ttsStatus === "loading"}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3 py-1.5 sm:py-1 text-[11px] font-semibold text-stone-700 hover:border-orange-400 hover:text-[#f97316] transition shadow-2xs cursor-pointer whitespace-nowrap"
                      title={
                        ttsStatus === "loading"
                          ? "Generating question audio..."
                          : ttsStatus === "playing"
                          ? "Pause question audio"
                          : ttsStatus === "paused"
                          ? "Resume question audio"
                          : ttsStatus === "ended"
                          ? "Replay question audio"
                          : "Play question audio with text-to-speech"
                      }
                    >
                      {ttsStatus === "loading" ? (
                        <>
                          <Loader2 size={13} className="text-[#f97316] animate-spin" />
                          <span className="text-[#f97316] font-bold">Loading Audio...</span>
                        </>
                      ) : ttsStatus === "playing" ? (
                        <>
                          <Pause size={13} className="text-[#f97316]" />
                          <span className="text-[#f97316] font-bold">Pause Audio</span>
                        </>
                      ) : ttsStatus === "paused" ? (
                        <>
                          <Play size={13} className="text-[#f97316]" />
                          <span className="text-[#f97316] font-bold">Resume Audio</span>
                        </>
                      ) : ttsStatus === "ended" ? (
                        <>
                          <RotateCcw size={13} className="text-stone-500" />
                          <span>Replay Question</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={13} className="text-stone-500" />
                          <span>Listen to Question</span>
                        </>
                      )}
                    </button>
                  </div>

                  {ttsBlockedNotice && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-900 flex items-center justify-between gap-2">
                      <span className="leading-snug">{ttsBlockedNotice}</span>
                      <button
                        type="button"
                        onClick={() => playQuestionAudio()}
                        className="shrink-0 rounded-lg bg-[#f97316] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#ea580c] transition cursor-pointer whitespace-nowrap"
                      >
                        Retry Audio
                      </button>
                    </div>
                  )}

                  <h1
                    data-testid="active-question-text"
                    className="text-base sm:text-lg lg:text-xl font-bold leading-snug tracking-tight text-[#18181b]"
                  >
                    {currentQuestion.questionText}
                  </h1>

                  {currentQuestion.context && (
                    <div className="text-xs text-stone-600 leading-relaxed bg-white p-3.5 rounded-xl border border-[#e7e3da] shadow-2xs">
                      <span className="font-semibold text-stone-800">💡 Context: </span>
                      {currentQuestion.context}
                    </div>
                  )}
                </div>

                {/* Live Spoken or Written Response Card */}
                <div className="rounded-2xl border border-[#e7e3da] bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e7e3da]/70">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <MessageSquare className="h-4 w-4 text-[#ea580c] shrink-0" />
                      <h3 className="font-bold text-sm text-[#18181b] whitespace-nowrap">
                        {textOnlyMode ? "Your Written Response" : "Live Spoken Response"}
                      </h3>
                      {textOnlyMode ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#ea580c] border border-orange-200">
                          <span>Typed Mode</span>
                        </span>
                      ) : isPlayingQuestion || turnState === "AI_SPEAKING" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200/90 shadow-2xs animate-pulse">
                          <Volume2 className="h-3.5 w-3.5 text-amber-600 animate-bounce" />
                          <span>AI is speaking... (Mic paused)</span>
                        </span>
                      ) : micEnabled && turnState === "USER_LISTENING" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 border border-emerald-300 shadow-2xs animate-in fade-in duration-200">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <span>Listening — Your turn to speak</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold text-stone-600 border border-stone-200">
                          <MicOff className="h-3 w-3 text-stone-400" />
                          <span>Muted</span>
                        </span>
                      )}

                      {isWhisperTranscribing && !textOnlyMode && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#f97316] border border-orange-200/80 animate-in fade-in duration-150">
                          <span className="h-2 w-2 rounded-full bg-[#f97316] animate-pulse" />
                          <span>Transcribing...</span>
                        </span>
                      )}
                    </div>

                    {transcript && !isQuestionLocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setTranscript("");
                          setInterimTranscript("");
                          finalTranscriptRef.current = "";
                        }}
                        className="text-xs text-stone-400 hover:text-stone-700 font-medium underline cursor-pointer px-1 py-0.5"
                        title="Clear response"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* AI Speaking Banner with Skip Option (voice mode only) */}
                  {!textOnlyMode && (isPlayingQuestion || turnState === "AI_SPEAKING") && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/90 bg-amber-50/80 px-3.5 py-2 text-xs text-amber-900 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2 min-w-0">
                        <Volume2 className="h-4 w-4 text-amber-600 shrink-0 animate-pulse" />
                        <span className="truncate">
                          <strong>AI is speaking...</strong> Mic paused to prevent audio feedback. Your turn to speak begins in a moment.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => stopQuestionAudio(true)}
                        className="rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 text-[11px] font-bold transition shadow-2xs cursor-pointer shrink-0"
                      >
                        Skip to My Turn
                      </button>
                    </div>
                  )}

                  {!textOnlyMode && (micError || cameraError) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3 py-2 text-xs text-rose-800">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        <span className="leading-snug">{micError || cameraError}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startCamera()}
                          className="rounded-lg bg-[#f97316] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#ea580c] transition cursor-pointer"
                        >
                          Reconnect Camera &amp; Mic
                        </button>
                      </div>
                    </div>
                  )}

                  {!textOnlyMode && !micEnabled && !micError && !isPlayingQuestion && turnState !== "AI_SPEAKING" && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-orange-200/90 bg-orange-50/80 px-3.5 py-2 text-xs text-stone-800 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2 min-w-0">
                        <MicOff className="h-4 w-4 text-[#ea580c] shrink-0" />
                        <span className="truncate">Microphone is off. Click <strong>Start Mic</strong> to resume speaking.</span>
                      </div>
                      <button
                        type="button"
                        onClick={toggleMic}
                        className="rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white px-3 py-1.5 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0"
                      >
                        <Mic size={13} />
                        <span>Start Mic</span>
                      </button>
                    </div>
                  )}

                  <textarea
                    rows={textOnlyMode ? 8 : 6}
                    readOnly={isQuestionLocked || isSubmittingAnswer}
                    value={
                      transcript
                        ? (interimTranscript ? `${transcript} ${interimTranscript}` : transcript)
                        : (interimTranscript || "")
                    }
                    onChange={(e) => {
                      setTranscript(e.target.value);
                      finalTranscriptRef.current = e.target.value;
                      if (submitValidationNotice) {
                        const wc = e.target.value.trim().split(/\s+/).filter(Boolean).length;
                        if (wc >= 3) setSubmitValidationNotice("");
                      }
                      if (!micEnabledRef.current && e.target.value.trim().length > 0) {
                        trackTextModeSelected("typed_input");
                      }
                    }}
                    placeholder={
                      textOnlyMode
                        ? "Type your structured technical answer here..."
                        : isPlayingQuestion || turnState === "AI_SPEAKING"
                        ? "AI is speaking the question... (Mic opens automatically when finished, or type now)"
                        : "Listening — Your turn to speak, or type here..."
                    }
                    className="w-full resize-none rounded-xl border border-stone-200/80 bg-[#faf8f4]/60 p-3.5 text-sm text-stone-800 leading-relaxed outline-none placeholder:text-stone-400 focus:bg-white focus:border-[#f97316] focus:ring-1 focus:ring-orange-300 transition"
                  />

                  {interimTranscript && !textOnlyMode && (
                    <div className="flex items-center gap-2 px-1 text-xs text-stone-500 italic animate-in fade-in duration-150">
                      <span className="h-2 w-2 rounded-full bg-[#f97316] animate-pulse shrink-0" />
                      <span className="truncate">Hearing: &ldquo;{interimTranscript}&rdquo;</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-8 text-center space-y-3">
                <Loader2 className="h-5 w-5 animate-spin text-[#ea580c] mx-auto" />
                <p className="text-stone-500 text-xs font-mono">Loading question...</p>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-[#faf8f4] hover:border-orange-300 px-3.5 py-2 text-xs font-bold text-stone-700 hover:text-[#ea580c] transition cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Choose Course &amp; Restart</span>
                </button>
              </div>
            )}
          </div>

          {/* Action Bar (Pinned cleanly at bottom of Right Panel) */}
          <div className="shrink-0 border-t border-[#e7e3da] p-3.5 sm:p-4 bg-[#faf8f4]/95 backdrop-blur-md space-y-2">
            {isMinTimeLocked ? (
              <p
                role="status"
                data-testid="min-response-lock-notice"
                className="text-center text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center justify-center gap-2 flex-wrap"
              >
                <span>Please spend at least 30 seconds answering this question before submitting.</span>
                <span
                  data-testid="min-response-countdown"
                  className="font-mono font-bold text-[#ea580c] tabular-nums"
                >
                  ({minSubmitRemaining}s)
                </span>
              </p>
            ) : submitValidationNotice ? (
              <p
                role="alert"
                className="text-center text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5"
              >
                {submitValidationNotice}
              </p>
            ) : null}
            <button
              ref={submitBtnRef}
              type="button"
              data-testid="submit-answer-btn"
              onClick={() => handleSubmitAnswer({ timedOutAuto: false })}
              disabled={!currentQuestion || isSubmittingAnswer || isQuestionLocked || isMinTimeLocked}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                !canManuallySubmit && !isMinTimeLocked ? "opacity-75" : ""
              }`}
            >
              {isSubmittingAnswer ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Evaluating Answer...</span>
                </>
              ) : (
                <>
                  <span>
                    {!auth?.isAuthenticated && currentIdx === 0 && !currentQuestion?.isFollowUp
                      ? "Submit Q1 & View Feedback Preview"
                      : isFinalQuestion && maxQuestions === DEFAULT_SESSION_QUESTIONS && !currentQuestion?.isFollowUp && auth?.isAuthenticated
                        ? "Submit & Complete 3-Question Sprint"
                        : isFinalQuestion
                          ? "Submit & View Results"
                          : "Submit Answer & Next Question"}
                  </span>
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </div>
        </aside>
      </main>

      {/* ===================================================
          FULL-SCREEN EXIT WARNING & CONFIRMATION MODAL
          Objective: ESC Key Detection & Exit Warning Protection
      =================================================== */}
      {showExitWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-2xl text-center space-y-5 animate-in zoom-in-95 duration-200">
            {/* Warning Icon */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <AlertCircle size={28} />
            </div>

            {/* Status Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800">
              <span>Interview Session Paused</span>
            </div>

            {/* Title */}
            <h2 className="text-xl md:text-2xl font-black text-[#18181b] tracking-tight">
              Are you sure you want to leave the interview?
            </h2>

            {/* Message */}
            <p className="text-xs md:text-sm text-stone-600 leading-relaxed max-w-md mx-auto">
              You are currently in an active interview. Leaving full-screen mode may interrupt your interview session. Are you sure you want to exit?
            </p>

            {/* Proctoring monitoring event display */}
            {exitEvents.length > 0 && (
              <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-4 py-2 text-[11px] font-mono text-stone-500 flex items-center justify-between">
                <span>Monitoring Event:</span>
                <span className="font-bold text-amber-700 uppercase">
                  {exitEvents[exitEvents.length - 1].type.replace("_", " ")}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmLeaveInterview}
                className="w-full sm:w-auto rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 py-3.5 px-5 text-xs md:text-sm font-bold transition active:scale-95 cursor-pointer"
              >
                Leave Interview
              </button>

              <button
                type="button"
                onClick={handleContinueInterview}
                className="w-full sm:flex-1 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] py-3.5 px-6 text-xs md:text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continue Interview</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterviewRoom() {
  if (!SHOW_INTERVIEWS) {
    return <InterviewComingSoon />;
  }

  return (
    <InterviewErrorBoundary>
      <InterviewRoomInner />
    </InterviewErrorBoundary>
  );
}