/**
 * Selective Monaco Editor loader for PrepSpaces DSA Arena.
 *
 * Imports ONLY the editor core, required editing features (find/replace, bracket matching,
 * auto-indent, comments, folding, formatting, hover, multicursor, parameter hints, snippets,
 * autocomplete), and the 4 supported languages (Java, Python, C++, JavaScript + TS worker
 * for JS IntelliSense/formatting).
 *
 * Drops ~77 unused languages, monaco-lsp-client, diff editor, color picker, and the unused
 * css.worker / html.worker / json.worker bundles.
 */
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

let monacoPromise = null;
let monacoConfigured = false;

export async function loadOptimizedMonaco() {
  if (monacoPromise) return monacoPromise;

  monacoPromise = (async () => {
    const monaco = await import("monaco-editor/editor/editor.api.js");

    // Load only required editor widgets, features, and the 4 supported languages in parallel.
    // Note: codicon styles are pulled in automatically by Monaco's editor widgets; direct `.css`
    // imports are blocked by monaco-editor 0.58 package exports map (which appends `.js`).
    await Promise.all([
      import("monaco-editor/editor/contrib/codelens/browser/codeLensCache.js"),
      import("monaco-editor/editor/common/services/treeViewsDndService.js"),
      import("monaco-editor/editor/browser/coreCommands.js"),
      import("monaco-editor/editor/browser/widget/codeEditor/codeEditorWidget.js"),
      import("monaco-editor/editor/contrib/bracketMatching/browser/bracketMatching.js"),
      import("monaco-editor/editor/contrib/clipboard/browser/clipboard.js"),
      import("monaco-editor/editor/contrib/comment/browser/comment.js"),
      import("monaco-editor/editor/contrib/contextmenu/browser/contextmenu.js"),
      import("monaco-editor/editor/contrib/cursorUndo/browser/cursorUndo.js"),
      import("monaco-editor/editor/contrib/find/browser/findController.js"),
      import("monaco-editor/features/find/register.js"),
      import("monaco-editor/editor/contrib/folding/browser/folding.js"),
      import("monaco-editor/editor/contrib/format/browser/formatActions.js"),
      import("monaco-editor/editor/contrib/hover/browser/hoverContribution.js"),
      import("monaco-editor/editor/contrib/indentation/browser/indentation.js"),
      import("monaco-editor/editor/contrib/lineSelection/browser/lineSelection.js"),
      import("monaco-editor/editor/contrib/linesOperations/browser/linesOperations.js"),
      import("monaco-editor/editor/contrib/multicursor/browser/multicursor.js"),
      import("monaco-editor/editor/contrib/parameterHints/browser/parameterHints.js"),
      import("monaco-editor/editor/contrib/snippet/browser/snippetController2.js"),
      import("monaco-editor/editor/contrib/suggest/browser/suggestController.js"),
      import("monaco-editor/editor/contrib/tokenization/browser/tokenization.js"),
      import("monaco-editor/editor/contrib/wordHighlighter/browser/wordHighlighter.js"),
      import("monaco-editor/editor/contrib/wordOperations/browser/wordOperations.js"),
      // Only the 4 supported DSA languages + TypeScript language feature service for JS autocomplete/formatting
      import("monaco-editor/languages/definitions/javascript/register.js"),
      import("monaco-editor/languages/definitions/python/register.js"),
      import("monaco-editor/languages/definitions/java/register.js"),
      import("monaco-editor/languages/definitions/cpp/register.js"),
      import("monaco-editor/languages/features/typescript/register.js"),
    ]);

    if (!monacoConfigured && typeof self !== "undefined") {
      self.MonacoEnvironment = {
        getWorker(_moduleId, label) {
          if (label === "typescript" || label === "javascript") {
            return new TsWorker();
          }
          return new EditorWorker();
        },
      };

      // Strict PrepSpaces System A theme — orange, black, neutral greys (ZERO blue/indigo/purple)
      monaco.editor.defineTheme("prepspaces-light", {
        base: "vs",
        inherit: false,
        rules: [
          { token: "", foreground: "111111", background: "FFFFFF" },
          { token: "comment", foreground: "6B6B6B", fontStyle: "italic" },
          { token: "keyword", foreground: "C2410C", fontStyle: "bold" },
          { token: "keyword.control", foreground: "C2410C", fontStyle: "bold" },
          { token: "keyword.operator", foreground: "C2410C" },
          { token: "storage", foreground: "C2410C", fontStyle: "bold" },
          { token: "storage.type", foreground: "C2410C", fontStyle: "bold" },
          { token: "identifier", foreground: "111111" },
          { token: "variable", foreground: "111111" },
          { token: "variable.predefined", foreground: "9A3412" },
          { token: "type", foreground: "111111", fontStyle: "bold" },
          { token: "type.identifier", foreground: "111111", fontStyle: "bold" },
          { token: "class", foreground: "111111", fontStyle: "bold" },
          { token: "string", foreground: "9A3412" },
          { token: "string.escape", foreground: "C2410C" },
          { token: "number", foreground: "9A3412" },
          { token: "number.hex", foreground: "9A3412" },
          { token: "number.float", foreground: "9A3412" },
          { token: "regexp", foreground: "9A3412" },
          { token: "delimiter", foreground: "555555" },
          { token: "delimiter.bracket", foreground: "555555" },
          { token: "delimiter.parenthesis", foreground: "555555" },
          { token: "delimiter.curly", foreground: "555555" },
          { token: "operator", foreground: "555555" },
          { token: "annotation", foreground: "6B6B6B" },
          { token: "meta", foreground: "555555" },
        ],
        colors: {
          "editor.background": "#FFFFFF",
          "editor.foreground": "#111111",
          "editor.lineHighlightBackground": "#FAFAFA",
          "editor.selectionBackground": "#FFF4EE",
          "editor.inactiveSelectionBackground": "#F4F4F5",
          "editorLineNumber.foreground": "#A1A1AA",
          "editorLineNumber.activeForeground": "#111111",
          "editorCursor.foreground": "#FF6B2C",
          "editor.findMatchHighlightBackground": "#FFD4C0",
          "editorIndentGuide.background": "#F4F4F5",
          "editorIndentGuide.activeBackground": "#D4D4D8",
          "editorBracketMatch.background": "#FFF4EE",
          "editorBracketMatch.border": "#FF6B2C",
          "editorBracketHighlight.foreground1": "#C2410C",
          "editorBracketHighlight.foreground2": "#555555",
          "editorBracketHighlight.foreground3": "#111111",
          "editorBracketHighlight.unexpectedBracket.foreground": "#B91C1C",
          "editorWidget.background": "#FFFFFF",
          "editorWidget.border": "#E5E5E5",
          "focusBorder": "#FF6B2C",
        },
      });
      monacoConfigured = true;
    }

    return monaco;
  })();

  return monacoPromise;
}
