import React from "react";
import { CheckCircle2, Clock, Circle, AlertTriangle, XCircle, Loader2, ShieldAlert } from "lucide-react";

export const LANGUAGE_OPTIONS = [
  { id: "javascript", label: "JavaScript", monacoId: "javascript" },
  { id: "python", label: "Python", monacoId: "python" },
  { id: "java", label: "Java", monacoId: "java" },
  { id: "cpp", label: "C++", monacoId: "cpp" },
];

// Restrained PrepSpaces System A difficulty tags (orange / black / neutral — zero blue/indigo/purple)
const DIFFICULTY_STYLES = {
  beginner: "bg-[#FAFAFA] text-[#555555] border-[#E5E5E5]",
  intermediate: "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]",
  advanced: "bg-[#F4F4F5] text-[#111111] border-[#D4D4D8]",
  expert: "bg-[#111111] text-white border-[#111111]",
};

const TYPE_LABELS = {
  standard: "Standard DSA",
  real_world: "Real-World",
  interview_challenge: "Interview",
};

export function DifficultyBadge({ difficulty = "beginner" }) {
  const key = String(difficulty || "beginner").toLowerCase();
  const label = key.charAt(0).toUpperCase() + key.slice(1);
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11.5px] font-medium leading-tight whitespace-nowrap ${
        DIFFICULTY_STYLES[key] || DIFFICULTY_STYLES.beginner
      }`}
    >
      {label}
    </span>
  );
}

export function ProblemTypeBadge({ type = "standard" }) {
  const key = String(type || "standard").toLowerCase();
  const isRealWorld = key === "real_world";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11.5px] font-medium leading-tight whitespace-nowrap ${
        isRealWorld
          ? "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]"
          : "bg-[#F4F4F5] text-[#555555] border-[#E5E5E5]"
      }`}
    >
      {TYPE_LABELS[key] || "Standard DSA"}
    </span>
  );
}

export function ProblemStatusIcon({ status = "unsolved", showLabel = false }) {
  const s = String(status || "unsolved").toLowerCase();
  if (s === "solved") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#111111]">
        <CheckCircle2 size={15} className="shrink-0 text-[#047857]" />
        {showLabel && <span>Solved</span>}
      </span>
    );
  }
  if (s === "attempted") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C2410C]">
        <Clock size={15} className="shrink-0" />
        {showLabel && <span>Attempted</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B6B6B]">
      <Circle size={14} className="shrink-0 text-[#D4D4D8]" />
      {showLabel && <span>Unsolved</span>}
    </span>
  );
}

const VERDICT_META = {
  queued: { label: "Queued", cls: "bg-[#F4F4F5] text-[#555555] border-[#E5E5E5]", icon: Loader2, spin: true },
  processing: { label: "Running...", cls: "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]", icon: Loader2, spin: true },
  accepted: { label: "Accepted", cls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]", icon: CheckCircle2 },
  wrong_answer: { label: "Wrong Answer", cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]", icon: XCircle },
  time_limit_exceeded: { label: "Time Limit Exceeded", cls: "bg-[#FFF4EE] text-[#9A3412] border-[#FFD4C0]", icon: Clock },
  memory_limit_exceeded: { label: "Memory Limit Exceeded", cls: "bg-[#FFF4EE] text-[#9A3412] border-[#FFD4C0]", icon: AlertTriangle },
  compilation_error: { label: "Compilation Error", cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]", icon: AlertTriangle },
  runtime_error: { label: "Runtime Error", cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]", icon: AlertTriangle },
  internal_execution_error: { label: "Execution Unavailable", cls: "bg-[#F4F4F5] text-[#111111] border-[#D4D4D8]", icon: ShieldAlert },
};

export function VerdictBadge({ verdict = "queued" }) {
  const meta = VERDICT_META[verdict] || VERDICT_META.internal_execution_error;
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-semibold ${meta.cls}`}>
      <Icon size={13} className={meta.spin ? "animate-spin" : ""} />
      <span>{meta.label}</span>
    </span>
  );
}

const VALIDATION_META = {
  draft: { label: "Draft", cls: "bg-[#F4F4F5] text-[#555555] border-[#E5E5E5]" },
  content_validated: { label: "Content Validated", cls: "bg-[#FAFAFA] text-[#111111] border-[#D4D4D8]" },
  awaiting_execution_validation: { label: "Awaiting Judge Validation", cls: "bg-[#FFF4EE] text-[#9A3412] border-[#FFD4C0]" },
  execution_verified: { label: "Execution Verified", cls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]" },
  published: { label: "Published", cls: "bg-[#FAFAFA] text-[#111111] border-[#D4D4D8]" },
};

export function ValidationStatusBadge({ status = "awaiting_execution_validation", validatedLanguages = [] }) {
  const meta = VALIDATION_META[status] || VALIDATION_META.awaiting_execution_validation;
  const langSuffix =
    status === "awaiting_execution_validation" && validatedLanguages.length > 0
      ? ` · ${validatedLanguages.map((l) => l.toUpperCase()).join("/")} tested`
      : "";
  return (
    <span
      data-testid="dsa-validation-status-badge"
      title={`Validation status: ${meta.label}${langSuffix}`}
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap ${meta.cls}`}
    >
      {meta.label}
    </span>
  );
}
