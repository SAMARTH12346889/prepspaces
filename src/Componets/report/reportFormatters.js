export const ANSWER_STATUS_META = {
  evaluated: {
    label: "Evaluated",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  answered: {
    label: "Evaluated",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  timed_out: {
    label: "Timed Out (60s Limit)",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  unanswered: {
    label: "Unanswered",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  evaluation_pending: {
    label: "Evaluation Pending",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
  recording_failure: {
    label: "Recording Issue (Excluded from Penalty)",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
  transcription_failure: {
    label: "Transcription Issue (Excluded from Penalty)",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
  evaluation_failure: {
    label: "Evaluation Deferred (Excluded from Penalty)",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
  evaluation_failed: {
    label: "Evaluation Deferred (Excluded from Penalty)",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
};

export function isTechnicalFailure(answerStatus) {
  return (
    answerStatus === "recording_failure" ||
    answerStatus === "transcription_failure" ||
    answerStatus === "evaluation_failure" ||
    answerStatus === "evaluation_failed"
  );
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (total === 0) return "—";
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function formatReportDate(isoOrMs) {
  if (!isoOrMs) return "Recently completed";
  const d = new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return "Recently completed";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getScoreTone(score100, answerStatus = "evaluated") {
  if (isTechnicalFailure(answerStatus) || score100 === null || score100 === undefined) {
    return {
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      bar: "bg-amber-500",
      ringStroke: "#d97706",
      badge: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  const n = Number(score100);
  if (n >= 75) {
    return {
      text: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      bar: "bg-emerald-500",
      ringStroke: "#10b981",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (n >= 55) {
    return {
      text: "text-[#ea580c]",
      bg: "bg-orange-50",
      border: "border-orange-200",
      bar: "bg-[#f97316]",
      ringStroke: "#f97316",
      badge: "bg-orange-50 text-[#ea580c] border-orange-200",
    };
  }
  if (n >= 30) {
    return {
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      bar: "bg-amber-500",
      ringStroke: "#d97706",
      badge: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    bar: "bg-rose-500",
    ringStroke: "#e11d48",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  };
}
