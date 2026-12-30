import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Copy, Check, Play, Send, Sparkles, Loader2, Save } from "lucide-react";
import { LANGUAGE_OPTIONS } from "./DsaBadges";

const loadMonaco = () => import("./monacoLoader").then((m) => m.loadOptimizedMonaco());

function useIsMobileEditor() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 768 || window.matchMedia?.("(pointer: coarse)")?.matches;
  });

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia?.("(pointer: coarse)")?.matches);
    };
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return isMobile;
}

export default function DsaCodeEditor({
  language,
  onLanguageChange,
  code,
  onCodeChange,
  onReset,
  onRun,
  onSubmit,
  isRunning,
  isSubmitting,
  saveState = "idle", // idle | saving | saved | local
  availableLanguages = ["javascript", "python", "java", "cpp"],
}) {
  const isMobile = useIsMobileEditor();
  const containerRef = useRef(null);
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const ignoreChangeRef = useRef(false);
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);
  const onCodeChangeRef = useRef(onCodeChange);
  const latestCodeRef = useRef(code);
  const latestLangMonacoIdRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  const [editorLoadError, setEditorLoadError] = useState(null);

  const langOptions = LANGUAGE_OPTIONS.filter((l) => availableLanguages.includes(l.id));
  const currentLangMeta = LANGUAGE_OPTIONS.find((l) => l.id === language) || LANGUAGE_OPTIONS[0];

  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;
  onCodeChangeRef.current = onCodeChange;
  latestCodeRef.current = code;
  latestLangMonacoIdRef.current = currentLangMeta.monacoId;

  // Mount Monaco on desktop only
  useEffect(() => {
    if (isMobile || !containerRef.current) return undefined;
    let disposed = false;

    loadMonaco()
      .then((monaco) => {
        if (disposed || !containerRef.current) return;
        monacoRef.current = monaco;
        const editor = monaco.editor.create(containerRef.current, {
          value: latestCodeRef.current || "",
          language: latestLangMonacoIdRef.current || currentLangMeta.monacoId,
          theme: "prepspaces-light",
          automaticLayout: true,
          minimap: { enabled: false },
          fontSize: 13.5,
          lineHeight: 22,
          fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          tabSize: 2,
          scrollBeyondLastLine: false,
          autoClosingBrackets: "always",
          autoIndent: "full",
          matchBrackets: "always",
          renderLineHighlight: "line",
          padding: { top: 12, bottom: 12 },
          roundedSelection: true,
          find: { addExtraSpaceOnTop: false },
          bracketPairColorization: { enabled: false },
        });

        editor.onDidChangeModelContent(() => {
          if (ignoreChangeRef.current) return;
          onCodeChangeRef.current?.(editor.getValue());
        });

        // Keyboard shortcuts: Ctrl/Cmd+Enter = Run, Ctrl/Cmd+Shift+Enter = Submit
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
          onRunRef.current?.();
        });
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
          onSubmitRef.current?.();
        });

        editorRef.current = editor;
        setEditorReady(true);
      })
      .catch((err) => {
        if (!disposed) setEditorLoadError(err?.message || "Editor failed to load; using fallback.");
      });

    return () => {
      disposed = true;
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
      setEditorReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  // Sync language model cleanly
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (model) {
      monacoRef.current.editor.setModelLanguage(model, currentLangMeta.monacoId);
    }
  }, [currentLangMeta.monacoId]);

  // Sync external code changes (language switch, draft restore, reset) without losing cursor unnecessarily
  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.getValue() !== code) {
      ignoreChangeRef.current = true;
      editorRef.current.setValue(code || "");
      ignoreChangeRef.current = false;
    }
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const handleFormat = () => {
    if (editorRef.current) {
      editorRef.current.getAction("editor.action.formatDocument")?.run?.();
    }
  };

  const handleMobileKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${code.slice(0, start)}  ${code.slice(end)}`;
      onCodeChange?.(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const lineCount = Math.max(1, (code || "").split("\n").length);

  return (
    <div className="flex h-full min-h-[320px] flex-col bg-white border border-[#E5E5E5] rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2">
        <div className="flex items-center gap-2">
          <label htmlFor="dsa-lang-select" className="sr-only">Programming language</label>
          <select
            id="dsa-lang-select"
            value={language}
            onChange={(e) => onLanguageChange?.(e.target.value)}
            className="h-8 rounded-md border border-[#D4D4D8] bg-white px-2.5 text-[12.5px] font-semibold text-[#111111] focus:border-[#FF6B2C] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/20 cursor-pointer"
          >
            {langOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#6B6B6B]">
            <Save size={12} />
            {saveState === "saving"
              ? "Saving..."
              : saveState === "saved"
                ? "Saved"
                : saveState === "local"
                  ? "Local draft"
                  : "Autosave on"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!isMobile && (
            <button
              type="button"
              onClick={handleFormat}
              title="Format code"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-transparent px-2 text-[12px] font-medium text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer transition-colors"
            >
              <Sparkles size={13} />
              <span className="hidden lg:inline">Format</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-transparent px-2 text-[12px] font-medium text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer transition-colors"
          >
            {copied ? <Check size={13} className="text-[#047857]" /> : <Copy size={13} />}
            <span className="hidden lg:inline">{copied ? "Copied" : "Copy"}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset to starter code"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-transparent px-2 text-[12px] font-medium text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer transition-colors"
          >
            <RotateCcw size={13} />
            <span className="hidden lg:inline">Reset</span>
          </button>

          <div className="mx-1 h-4 w-px bg-[#E5E5E5] hidden sm:block" />

          <button
            type="button"
            onClick={onRun}
            disabled={isRunning || isSubmitting}
            title="Run sample/custom test cases (Ctrl+Enter)"
            className="ps-btn ps-btn-secondary ps-btn-sm disabled:opacity-50"
          >
            {isRunning ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
            <span>Run</span>
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isRunning || isSubmitting}
            title="Submit against all official test cases (Ctrl+Shift+Enter)"
            className="ps-btn ps-btn-accent ps-btn-sm disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Editor Surface */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {isMobile || editorLoadError ? (
          <div className="flex h-full flex-col">
            {isMobile && (
              <div className="bg-[#FFF4EE] border-b border-[#FED7AA] px-3 py-1.5 text-[11px] text-[#9A3412]">
                Mobile code mode enabled for reliable touch editing. Use Tab/two spaces for indentation.
              </div>
            )}
            <div className="flex flex-1 min-h-[260px] overflow-auto bg-white">
              <div
                aria-hidden="true"
                className="select-none border-r border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-3 text-right text-[12px] leading-[22px] text-[#A1A1AA] ps-code"
              >
                {Array.from({ length: lineCount }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                aria-label={`${currentLangMeta.label} code editor`}
                value={code || ""}
                onChange={(e) => onCodeChange?.(e.target.value)}
                onKeyDown={handleMobileKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                wrap="off"
                className="flex-1 resize-none border-0 bg-white p-3 text-[13px] leading-[22px] text-[#111111] whitespace-pre overflow-x-auto focus:outline-none ps-code"
              />
            </div>
          </div>
        ) : (
          <>
            {!editorReady && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white text-[13px] text-[#6B6B6B]">
                <Loader2 size={16} className="mr-2 animate-spin text-[#FF6B2C]" />
                Loading Monaco editor...
              </div>
            )}
            <div ref={containerRef} className="h-full w-full" />
          </>
        )}
      </div>

      {/* Footer shortcut bar */}
      <div className="hidden sm:flex items-center justify-between border-t border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 text-[11px] text-[#6B6B6B]">
        <span>{currentLangMeta.label} • Isolated Judge Execution</span>
        <span>Ctrl+Enter Run · Ctrl+Shift+Enter Submit</span>
      </div>
    </div>
  );
}
