import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import SiteHeader from "../../Componets/SiteHeader";
import { useAuth } from "../../context/AuthContext";
import {
  fetchDsaProblem,
  fetchDsaDrafts,
  saveDsaDraft,
  toggleDsaBookmark,
  submitDsaCode,
  pollSubmissionUntilDone,
  fetchProblemSubmissions,
  readLocalDraft,
  writeLocalDraft,
  removeLocalDraft,
} from "../../services/dsaService";
import DsaProblemStatement from "../../Componets/dsa/DsaProblemStatement";
import DsaCodeEditor from "../../Componets/dsa/DsaCodeEditor";
import DsaTestPanel from "../../Componets/dsa/DsaTestPanel";

const DEFAULT_LANG = "javascript";

export default function DsaProblemPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionBanner, setActionBanner] = useState(null);

  const [language, setLanguage] = useState(DEFAULT_LANG);
  const [draftsByLang, setDraftsByLang] = useState({});
  const [saveState, setSaveState] = useState("idle");

  const [leftTab, setLeftTab] = useState("description");
  const [bottomTab, setBottomTab] = useState("cases");
  const [mobilePane, setMobilePane] = useState("problem"); // problem | code | results
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [customStdin, setCustomStdin] = useState("");
  const [useCustomInput, setUseCustomInput] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  // Resizable split state (desktop)
  const [splitPct, setSplitPct] = useState(44);
  const draggingRef = useRef(false);
  const workspaceRef = useRef(null);
  const saveTimerRef = useRef(null);

  const currentCode =
    draftsByLang[language] !== undefined
      ? draftsByLang[language]
      : problem?.starterCode?.[language] || "";

  // Load problem + persisted drafts + history
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setActiveSubmission(null);
    setActionBanner(null);

    fetchDsaProblem(slug)
      .then(async (res) => {
        if (!active) return;
        const prob = res?.problem;
        setProblem(prob);
        const langs = prob?.languages || ["javascript", "python", "java", "cpp"];
        const initialLang = langs.includes("javascript") ? "javascript" : langs[0];
        setLanguage(initialLang);

        // Seed drafts from localStorage first
        const mergedDrafts = {};
        for (const l of langs) {
          const local = readLocalDraft(slug, l);
          if (local !== null) mergedDrafts[l] = local;
        }

        if (isAuthenticated && prob?.id) {
          const [draftRes, subRes] = await Promise.all([
            fetchDsaDrafts(prob.id).catch(() => null),
            fetchProblemSubmissions(prob.id).catch(() => null),
          ]);
          if (!active) return;
          if (draftRes?.drafts) {
            for (const [lang, obj] of Object.entries(draftRes.drafts)) {
              if (typeof obj?.code === "string") mergedDrafts[lang] = obj.code;
            }
          }
          setSubmissions(subRes?.submissions || []);
        }
        setDraftsByLang(mergedDrafts);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load problem.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [slug, isAuthenticated]);

  // Drag-resize handler for desktop split pane
  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(68, Math.max(28, pct)));
    };
    const onUp = () => {
      draggingRef.current = false;
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const handleCodeChange = useCallback(
    (nextCode) => {
      setDraftsByLang((prev) => ({ ...prev, [language]: nextCode }));
      writeLocalDraft(slug, language, nextCode);

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (!isAuthenticated || !problem?.id) {
        setSaveState("local");
        return;
      }
      setSaveState("saving");
      saveTimerRef.current = setTimeout(() => {
        saveDsaDraft({ problemId: problem.id, language, code: nextCode })
          .then(() => setSaveState("saved"))
          .catch(() => setSaveState("local"));
      }, 900);
    },
    [language, slug, isAuthenticated, problem?.id]
  );

  const handleReset = useCallback(() => {
    if (!problem) return;
    const starter = problem.starterCode?.[language] || "";
    setDraftsByLang((prev) => ({ ...prev, [language]: starter }));
    removeLocalDraft(slug, language);
    if (isAuthenticated) {
      saveDsaDraft({ problemId: problem.id, language, code: starter }).catch(() => {});
    }
    setActionBanner({ type: "info", text: "Code reset to starter template." });
  }, [problem, language, slug, isAuthenticated]);

  const executeCode = useCallback(
    async (mode) => {
      if (!problem) return;
      if (!isAuthenticated) {
        setActionBanner({
          type: "auth",
          text: `Please sign in to ${mode === "submit" ? "submit your solution" : "run code against the judge"}.`,
        });
        return;
      }
      setActionBanner(null);
      if (mode === "run") setIsRunning(true);
      else setIsSubmitting(true);
      setBottomTab("results");
      setMobilePane("results");

      try {
        const res = await submitDsaCode({
          problemId: problem.id,
          language,
          sourceCode: currentCode,
          mode,
          customStdin: mode === "run" && useCustomInput ? customStdin : "",
        });
        let sub = res?.submission;
        setActiveSubmission(sub);
        if (sub && (sub.status === "queued" || sub.status === "processing")) {
          sub = await pollSubmissionUntilDone(sub.id, {
            onUpdate: (u) => setActiveSubmission(u),
          });
          setActiveSubmission(sub);
        }
        if (mode === "submit" && sub?.status === "accepted") {
          setProblem((prev) => (prev ? { ...prev, userStatus: "solved" } : prev));
        } else if (mode === "submit" && sub && sub.status !== "internal_execution_error") {
          setProblem((prev) => (prev && prev.userStatus !== "solved" ? { ...prev, userStatus: "attempted" } : prev));
        }
        fetchProblemSubmissions(problem.id)
          .then((h) => setSubmissions(h?.submissions || []))
          .catch(() => {});
      } catch (err) {
        setActionBanner({ type: "error", text: err?.message || "Execution request failed." });
      } finally {
        setIsRunning(false);
        setIsSubmitting(false);
      }
    },
    [problem, isAuthenticated, language, currentCode, useCustomInput, customStdin]
  );

  const handleToggleBookmark = async () => {
    if (!problem || !isAuthenticated) {
      setActionBanner({ type: "auth", text: "Please sign in to bookmark problems." });
      return;
    }
    const next = !problem.isBookmarked;
    setProblem((prev) => (prev ? { ...prev, isBookmarked: next } : prev));
    try {
      await toggleDsaBookmark(problem.id, next);
    } catch {
      setProblem((prev) => (prev ? { ...prev, isBookmarked: !next } : prev));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
        <SiteHeader />
        <div className="flex flex-1 items-center justify-center text-[14px] text-[#6B6B6B]">
          <Loader2 size={18} className="mr-2 animate-spin text-[#FF6B2C]" />
          Loading problem workspace...
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
        <SiteHeader />
        <div className="mx-auto max-w-[560px] px-4 py-16 text-center space-y-4">
          <AlertCircle size={32} className="mx-auto text-[#B91C1C]" />
          <h1 className="text-[22px] font-bold text-[#111111]">Problem not available</h1>
          <p className="text-[14px] text-[#555555]">{error || "We could not find this DSA problem."}</p>
          <Link
            to="/practice/dsa"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111111] px-4 text-[13.5px] font-semibold text-white"
          >
            <ArrowLeft size={14} /> Back to DSA Arena
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-[#FAFAFA] overflow-hidden">
      <SiteHeader />

      {/* Compact workspace sub-header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E5] bg-white px-3 sm:px-4 py-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/practice/dsa"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E5E5] px-2.5 text-[12px] font-semibold text-[#111111] hover:bg-[#F4F4F5] shrink-0"
          >
            <ArrowLeft size={13} />
            <span className="hidden sm:inline">Problems</span>
          </Link>
          <span className="truncate text-[13px] font-semibold text-[#111111]">
            {problem.problemCode} · {problem.title}
          </span>
        </div>

        {/* Mobile pane switcher */}
        <div className="flex md:hidden items-center gap-0.5 rounded-lg bg-[#F4F4F5] p-0.5 shrink-0">
          {["problem", "code", "results"].map((pane) => (
            <button
              key={pane}
              type="button"
              onClick={() => setMobilePane(pane)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                mobilePane === pane ? "bg-white text-[#111111] shadow-xs" : "text-[#555555]"
              }`}
            >
              {pane}
            </button>
          ))}
        </div>
      </div>

      {/* Staging/offline execution notice banner */}
      {problem.executionEnabled === false && (
        <div
          data-testid="dsa-execution-disabled-banner"
          className="border-b border-[#FFD4C0] bg-[#FFF4EE] px-4 py-2 text-[12.5px] text-[#9A3412] shrink-0"
        >
          <strong className="font-semibold">Code execution is not yet available in staging.</strong>{" "}
          You can explore the problem, switch between Java, Python, C++, and JavaScript, edit code, and save drafts.
        </div>
      )}

      {actionBanner && (
        <div
          className={`flex items-center justify-between gap-3 border-b px-4 py-2 text-[12.5px] shrink-0 ${
            actionBanner.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#FED7AA] bg-[#FFF4EE] text-[#9A3412]"
          }`}
        >
          <span>
            {actionBanner.text}{" "}
            {actionBanner.type === "auth" && (
              <Link to="/login" className="font-semibold underline">
                Sign in
              </Link>
            )}
          </span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mount ONLY the active viewport layout so only one Monaco/editor instance exists */}
      {isDesktop ? (
        <div
          ref={workspaceRef}
          className="flex flex-1 min-h-0 p-2.5 gap-1.5 overflow-hidden"
        >
          <div style={{ width: `${splitPct}%` }} className="min-w-[300px] h-full overflow-hidden">
            <DsaProblemStatement
              problem={problem}
              activeTab={leftTab}
              onTabChange={setLeftTab}
              onToggleBookmark={handleToggleBookmark}
              submissions={submissions}
              onSelectSubmission={(sub) => {
                setActiveSubmission(sub);
                setBottomTab("results");
              }}
              isAuthenticated={isAuthenticated}
              language={language}
              code={currentCode}
            />
          </div>

          {/* Drag handle */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize workspace panes"
            onPointerDown={() => {
              draggingRef.current = true;
              document.body.style.userSelect = "none";
            }}
            className="w-1.5 shrink-0 rounded-full bg-transparent hover:bg-[#FF6B2C]/40 active:bg-[#FF6B2C] cursor-col-resize transition-colors"
          />

          <div className="flex-1 min-w-[340px] flex flex-col gap-2 h-full overflow-hidden">
            <div className="flex-[3] min-h-0 overflow-hidden">
              <DsaCodeEditor
                language={language}
                onLanguageChange={setLanguage}
                code={currentCode}
                onCodeChange={handleCodeChange}
                onReset={handleReset}
                onRun={() => executeCode("run")}
                onSubmit={() => executeCode("submit")}
                isRunning={isRunning}
                isSubmitting={isSubmitting}
                saveState={saveState}
                availableLanguages={problem.languages}
              />
            </div>
            <div className="flex-[2] min-h-[190px] max-h-[45%] overflow-hidden">
              <DsaTestPanel
                publicTestCases={problem.publicTestCases}
                customStdin={customStdin}
                onCustomStdinChange={setCustomStdin}
                useCustomInput={useCustomInput}
                onUseCustomInputChange={setUseCustomInput}
                activeSubmission={activeSubmission}
                activeTab={bottomTab}
                onTabChange={setBottomTab}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 flex-col p-2.5 overflow-hidden">
          {mobilePane === "problem" && (
            <div className="flex-1 min-h-0 overflow-hidden">
              <DsaProblemStatement
                problem={problem}
                activeTab={leftTab}
                onTabChange={setLeftTab}
                onToggleBookmark={handleToggleBookmark}
                submissions={submissions}
                onSelectSubmission={(sub) => {
                  setActiveSubmission(sub);
                  setBottomTab("results");
                  setMobilePane("results");
                }}
                isAuthenticated={isAuthenticated}
                language={language}
                code={currentCode}
              />
            </div>
          )}
          {mobilePane === "code" && (
            <div className="flex-1 min-h-0 overflow-hidden">
              <DsaCodeEditor
                language={language}
                onLanguageChange={setLanguage}
                code={currentCode}
                onCodeChange={handleCodeChange}
                onReset={handleReset}
                onRun={() => executeCode("run")}
                onSubmit={() => executeCode("submit")}
                isRunning={isRunning}
                isSubmitting={isSubmitting}
                saveState={saveState}
                availableLanguages={problem.languages}
              />
            </div>
          )}
          {mobilePane === "results" && (
            <div className="flex-1 min-h-0 overflow-hidden">
              <DsaTestPanel
                publicTestCases={problem.publicTestCases}
                customStdin={customStdin}
                onCustomStdinChange={setCustomStdin}
                useCustomInput={useCustomInput}
                onUseCustomInputChange={setUseCustomInput}
                activeSubmission={activeSubmission}
                activeTab={bottomTab}
                onTabChange={setBottomTab}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
