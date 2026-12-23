import React, { useState, useEffect, useRef } from "react";
import { Upload, FileText, Trash2, ChevronDown, ChevronUp, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

const PERS_TOKEN_KEY = "prepspaces_pers_token";

function getStoredPersToken() {
  try {
    return typeof window !== "undefined" ? sessionStorage.getItem(PERS_TOKEN_KEY) || "" : "";
  } catch {
    return "";
  }
}

function setStoredPersToken(tok) {
  try {
    if (typeof window === "undefined") return;
    if (tok) sessionStorage.setItem(PERS_TOKEN_KEY, tok);
    else sessionStorage.removeItem(PERS_TOKEN_KEY);
  } catch {}
}

/**
 * Minimal, collapsed-by-default Phase 2 Resume + Job Description panel.
 * Strictly reuses PrepSpaces' existing neutral stone/orange setup card styling.
 * Raw files are uploaded in multipart form-data and discarded in memory on the backend.
 */
export default function ResumeJdPanel({
  apiUrl = "",
  buildInterviewHeaders,
  role = "",
  difficulty = "adaptive",
  onProfileChange,
}) {
  const [expanded, setExpanded] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profile, setProfile] = useState(null);
  const checkedRef = useRef(false);

  const getHeaders = (includeJson = false) => {
    const base = buildInterviewHeaders ? buildInterviewHeaders(includeJson).headers : {};
    const persTok = getStoredPersToken();
    return persTok ? { ...base, "x-personalization-token": persTok } : base;
  };

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/api/interviews/personalization`, {
          method: "GET",
          credentials: "include",
          headers: getHeaders(false),
        });
        if (!res.ok || !active) return;
        const data = await res.json().catch(() => null);
        if (active && data?.exists && data?.profile) {
          setProfile(data.profile);
          if (typeof onProfileChange === "function") onProfileChange(data.profile);
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [apiUrl]);

  const handleAnalyze = async () => {
    setError("");
    setNotice("");
    if (!resumeFile && !jdFile && !jdText.trim() && !profile) {
      setError("Please upload a resume (PDF, DOCX, or TXT) or paste a job description.");
      return;
    }

    setLoading(true);
    try {
      let res;
      if (resumeFile || jdFile) {
        const fd = new FormData();
        if (resumeFile) fd.append("resume", resumeFile);
        if (jdFile) fd.append("jobDescriptionFile", jdFile);
        if (jdText.trim()) fd.append("jobDescriptionText", jdText.trim());
        if (role) fd.append("role", role);
        if (difficulty) fd.append("difficulty", difficulty);
        res = await fetch(`${apiUrl}/api/interviews/personalization/analyze`, {
          method: "POST",
          credentials: "include",
          headers: getHeaders(false),
          body: fd,
        });
      } else {
        res = await fetch(`${apiUrl}/api/interviews/personalization/analyze`, {
          method: "POST",
          credentials: "include",
          headers: getHeaders(true),
          body: JSON.stringify({
            jobDescriptionText: jdText.trim(),
            role,
            difficulty,
          }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not analyze the uploaded document. Please try again.");
        return;
      }

      if (data?.personalizationToken) {
        setStoredPersToken(data.personalizationToken);
      }
      if (data?.profile) {
        setProfile(data.profile);
        setResumeFile(null);
        setJdFile(null);
        setNotice("Personalized blueprint ready. Raw files were parsed in memory and not stored.");
        if (typeof onProfileChange === "function") onProfileChange(data.profile);
      }
    } catch {
      setError("Network error while analyzing documents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setNotice("");
    setDeleting(true);
    try {
      const res = await fetch(`${apiUrl}/api/interviews/personalization`, {
        method: "DELETE",
        credentials: "include",
        headers: getHeaders(false),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.message || "Failed to delete resume data.");
        return;
      }
      setStoredPersToken("");
      setProfile(null);
      setResumeFile(null);
      setJdFile(null);
      setJdText("");
      setNotice("Resume and extracted data permanently deleted.");
      if (typeof onProfileChange === "function") onProfileChange(null);
    } catch {
      setError("Network error while deleting resume data.");
    } finally {
      setDeleting(false);
    }
  };

  const summary = profile?.comparison?.alignmentSummary || null;
  const rows = (profile?.comparison?.rows || []).slice(0, 6);
  const hasUploadedResume = Boolean(
    profile &&
      profile.sourceMeta?.resumeFormat &&
      profile.sourceMeta.resumeFormat !== "none"
  );

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full min-h-[42px] px-3 py-2 flex items-center justify-between text-left cursor-pointer"
        aria-expanded={expanded}
      >
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-stone-700 font-mono">
          <FileText size={13} className={profile ? "text-[#ea580c]" : "text-stone-500"} />
          <span>
            {profile ? "Personalization Active (Resume + JD)" : "Optional: Resume + Job Description"}
          </span>
        </span>
        {expanded ? (
          <ChevronUp size={15} className="text-stone-500 shrink-0" />
        ) : (
          <ChevronDown size={15} className="text-stone-500 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-stone-200/80 space-y-2.5 text-xs">
          <p className="text-[11px] text-stone-600 leading-snug">
            Upload a PDF, DOCX, or TXT resume (max 5 MB) and paste or upload a job description to tailor questions to your experience and gaps. Raw files are parsed in memory and never stored.
          </p>

          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block rounded-xl border border-dashed border-stone-300 bg-white px-2.5 py-2 cursor-pointer hover:border-orange-300 transition">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-700">
                <Upload size={13} className="text-stone-500" />
                <span className="truncate">{resumeFile ? resumeFile.name : "Upload Resume (.pdf/.docx/.txt)"}</span>
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="sr-only"
                onChange={(e) => {
                  setError("");
                  setResumeFile(e.target.files?.[0] || null);
                }}
              />
            </label>

            <label className="block rounded-xl border border-dashed border-stone-300 bg-white px-2.5 py-2 cursor-pointer hover:border-orange-300 transition">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-700">
                <Upload size={13} className="text-stone-500" />
                <span className="truncate">{jdFile ? jdFile.name : "Upload JD (optional)"}</span>
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="sr-only"
                onChange={(e) => {
                  setError("");
                  setJdFile(e.target.files?.[0] || null);
                }}
              />
            </label>
          </div>

          <textarea
            rows={3}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Or paste the target job description here (requirements, responsibilities, preferred skills)..."
            className="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 placeholder:text-stone-400 outline-none focus:border-orange-500"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading || deleting}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-3 py-1.5 text-[11px] font-bold text-white transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              <span>{loading ? "Analyzing..." : profile ? "Update Analysis" : "Analyze & Personalize"}</span>
            </button>

            {profile && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading || deleting}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:border-rose-300 hover:text-rose-700 px-3 py-1.5 text-[11px] font-semibold text-stone-700 transition disabled:opacity-50 cursor-pointer"
              >
                {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                <span>Delete Resume Data</span>
              </button>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-800">
              <AlertCircle size={13} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <p className="text-[11px] text-emerald-700 font-medium">{notice}</p>
          )}

          {profile && summary && (
            <div className="rounded-xl border border-stone-200 bg-white p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-stone-800">
                  Target: {profile.blueprint?.targetRole || "Role"}
                </span>
                {hasUploadedResume && (
                  <span className="font-mono text-stone-600">
                    {summary.evidenceFoundCount} matched · {summary.needsValidationCount} validate · {summary.gapCount} gap(s)
                  </span>
                )}
              </div>

              {hasUploadedResume && rows.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-500 font-mono">
                        <th className="py-1 pr-2 font-semibold">Requirement</th>
                        <th className="py-1 pr-2 font-semibold">Resume Evidence</th>
                        <th className="py-1 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={`${r.requirement}-${i}`} className="border-b border-stone-100 last:border-b-0">
                          <td className="py-1 pr-2 font-medium text-stone-800">{r.requirement}</td>
                          <td className="py-1 pr-2 text-stone-600">{r.candidateEvidence}</td>
                          <td className="py-1 font-mono text-stone-700 whitespace-nowrap">
                            {r.assessment === "evidence_found"
                              ? "Evidence found"
                              : r.assessment === "needs_validation"
                              ? "Needs validation"
                              : r.assessment === "needs_assessment"
                              ? "Needs assessment"
                              : "Gap"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-stone-200 bg-stone-50/70 px-2.5 py-2 text-[11px] text-stone-600 leading-snug">
                  No resume uploaded yet. Upload a PDF, DOCX, or TXT resume and click{" "}
                  <span className="font-semibold text-stone-800">Update Analysis</span> to generate the requirement-by-requirement comparison table.
                </p>
              )}

              {profile.blueprint?.companyDisclaimer && (
                <p className="text-[10px] text-stone-500">{profile.blueprint.companyDisclaimer}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
