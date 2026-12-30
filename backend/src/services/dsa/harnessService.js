/**
 * Trusted Function-Signature Driver Harness & Output Comparator.
 *
 * Combines untrusted student code with the server-side trusted driver ONLY
 * immediately before forwarding to the isolated execution server.
 * Hidden drivers are NEVER sent to the frontend.
 */

export function assembleExecutableSource(language, studentCode = "", trustedDriver = "") {
  const code = String(studentCode || "");
  const driver = String(trustedDriver || "");
  if (!driver.trim()) return code;

  const lang = String(language || "").toLowerCase();
  if (lang === "java") {
    // Strip any accidental `public` modifier on student's `class Solution` so
    // it coexists cleanly with `public class Main` inside Main.java.
    const safeStudent = code.replace(/\bpublic\s+class\s+Solution\b/g, "class Solution");
    // Move student imports ahead of Main class or keep Java's compilation units cleanly ordered.
    const importLines = [];
    const bodyLines = [];
    for (const line of `${safeStudent}\n${driver}`.split(/\r?\n/)) {
      if (/^\s*import\s+[\w.*]+\s*;\s*$/.test(line)) {
        if (!importLines.includes(line.trim())) importLines.push(line.trim());
      } else {
        bodyLines.push(line);
      }
    }
    return `${importLines.join("\n")}\n\n${bodyLines.join("\n")}\n`;
  }

  if (lang === "cpp") {
    // Ensure student code precedes `main()` in the trusted driver.
    return `${code}\n\n// --- PrepSpaces Trusted Harness ---\n${driver}\n`;
  }

  if (lang === "python") {
    return `${code}\n\n# --- PrepSpaces Trusted Harness ---\n${driver}\n`;
  }

  // javascript (Node.js)
  return `${code}\n\n// --- PrepSpaces Trusted Harness ---\n${driver}\n`;
}

function normalizeWhitespace(str = "") {
  return String(str ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .join("\n")
    .trim();
}

/**
 * Compares actual program stdout against expected output using the problem's
 * explicit comparison rule. Never silently ignores wrong output.
 */
export function compareOutputs(actualRaw = "", expectedRaw = "", comparisonMode = "whitespace_normalized", numericTolerance = 1e-6) {
  const actualClean = String(actualRaw ?? "").replace(/\r\n/g, "\n").replace(/\n+$/, "");
  const expectedClean = String(expectedRaw ?? "").replace(/\r\n/g, "\n").replace(/\n+$/, "");

  if (comparisonMode === "exact") {
    return actualClean === expectedClean;
  }

  if (comparisonMode === "numeric_tolerance") {
    const aTokens = normalizeWhitespace(actualClean).split(/\s+/).filter(Boolean);
    const eTokens = normalizeWhitespace(expectedClean).split(/\s+/).filter(Boolean);
    if (aTokens.length !== eTokens.length) return false;
    const tol = Number.isFinite(Number(numericTolerance)) ? Math.abs(Number(numericTolerance)) : 1e-6;
    for (let i = 0; i < eTokens.length; i++) {
      const aNum = Number(aTokens[i]);
      const eNum = Number(eTokens[i]);
      if (!Number.isFinite(aNum) || !Number.isFinite(eNum)) {
        if (aTokens[i] !== eTokens[i]) return false;
      } else if (Math.abs(aNum - eNum) > tol) {
        return false;
      }
    }
    return true;
  }

  if (comparisonMode === "unordered_array") {
    const aTokens = normalizeWhitespace(actualClean).split(/\s+/).filter(Boolean).sort();
    const eTokens = normalizeWhitespace(expectedClean).split(/\s+/).filter(Boolean).sort();
    if (aTokens.length !== eTokens.length) return false;
    return aTokens.every((tok, idx) => tok === eTokens[idx]);
  }

  // Default: whitespace_normalized
  return normalizeWhitespace(actualClean) === normalizeWhitespace(expectedClean);
}
