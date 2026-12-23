/**
 * Secure Document Parser Service (Pure JS — Cloudflare Workers & Node 22 compatible)
 *
 * Security & privacy guarantees:
 * - Zero new external npm dependencies; uses Web standard DecompressionStream.
 * - Magic-byte sniffing (never trusts file extension or Content-Type header alone).
 * - Strict size limits (5 MB PDF/DOCX, 200 KB TXT, 32 KB pasted JD text).
 * - Zip-bomb protection (bounded entry count, per-entry and total uncompressed caps).
 * - Macro-enabled Office rejection (.docm, vbaProject.bin) and encrypted PDF rejection.
 * - Raw file bytes are parsed strictly in memory and never persisted or logged.
 * - Strips control characters and prompt-boundary tags before downstream LLM use.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB for PDF / DOCX
export const MAX_TXT_BYTES = 200 * 1024; // 200 KB for TXT uploads
export const MAX_JD_TEXT_CHARS = 24000; // ~24 KB sanitized pasted JD text
export const MAX_RESUME_TEXT_CHARS = 24000; // ~24 KB extracted resume text cap
export const MAX_ZIP_ENTRIES = 200;
export const MAX_UNCOMPRESSED_ENTRY_BYTES = 2 * 1024 * 1024; // 2 MB per XML entry / PDF stream
export const MAX_UNCOMPRESSED_TOTAL_BYTES = 4 * 1024 * 1024; // 4 MB total per document

const SUPPORTED_EXTENSIONS = new Set(["pdf", "docx", "txt"]);
const REJECTED_EXTENSIONS = new Set(["docm", "xlsm", "pptm", "exe", "dll", "bat", "sh", "js", "html", "htm", "svg", "zip"]);

export class DocumentParseError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = "DocumentParseError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Strips invisible control chars, zero-width chars, and prompt boundary tags
 * to harden downstream structured extraction against prompt injection.
 */
export function sanitizeDocumentText(raw = "", maxChars = MAX_RESUME_TEXT_CHARS) {
  return String(raw || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[\u200B-\u200F\uFEFF]/g, "")
    .replace(/<\/?(?:candidate_resume|job_description|system|instructions|prompt)[^>]*>/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
    .slice(0, maxChars);
}

function getFileExtension(filename = "") {
  const parts = String(filename || "").toLowerCase().trim().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

function startsWithBytes(bytes, prefix) {
  if (!bytes || bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function readUint16LE(bytes, offset) {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUint32LE(bytes, offset) {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function decodeXmlEntities(str = "") {
  return String(str || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/**
 * Inflates compressed bytes with strict output byte limit (zip/zlib bomb guard).
 */
async function inflateWithLimit(compressedBytes, format = "deflate-raw", maxBytes = MAX_UNCOMPRESSED_ENTRY_BYTES) {
  if (typeof DecompressionStream === "undefined") {
    throw new DocumentParseError(
      "RUNTIME_UNSUPPORTED",
      "Document decompression is unavailable in this runtime.",
      500
    );
  }
  const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream(format));
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel("Uncompressed size limit exceeded").catch(() => {});
          throw new DocumentParseError(
            "DECOMPRESSED_TOO_LARGE",
            "Uploaded document expands beyond the allowed safety limit.",
            413
          );
        }
        chunks.push(value);
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {}
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Detects real file format using magic bytes, rejecting spoofed extensions & dangerous formats.
 */
export function detectAndValidateFileFormat(bytes, filename = "", contentType = "", label = "file") {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    throw new DocumentParseError("EMPTY_FILE", `The uploaded ${label} is empty.`, 400);
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new DocumentParseError(
      "FILE_TOO_LARGE",
      `The uploaded ${label} exceeds the 5 MB limit.`,
      413
    );
  }

  // Check legacy binary .doc OLE2 magic or executable headers before generic extension check
  const isExe = startsWithBytes(bytes, [0x4d, 0x5a]); // MZ
  const isElf = startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46]); // \x7fELF
  const isLegacyDoc = startsWithBytes(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); // OLE2 .doc
  if (isExe || isElf) {
    throw new DocumentParseError(
      "UNSUPPORTED_FORMAT",
      `The uploaded ${label} appears to be a binary executable and was rejected.`,
      415
    );
  }
  if (isLegacyDoc) {
    throw new DocumentParseError(
      "LEGACY_DOC_UNSUPPORTED",
      `Legacy binary .doc files are not supported. Please save as .docx or .pdf and upload again.`,
      415
    );
  }

  const ext = getFileExtension(filename);
  if (ext && REJECTED_EXTENSIONS.has(ext)) {
    throw new DocumentParseError(
      "UNSUPPORTED_FORMAT",
      `Unsupported ${label} format (.${ext}). Please upload a PDF, DOCX, or TXT file.`,
      415
    );
  }
  if (ext && !SUPPORTED_EXTENSIONS.has(ext)) {
    throw new DocumentParseError(
      "UNSUPPORTED_FORMAT",
      `Unsupported ${label} format (.${ext}). Please upload a PDF, DOCX, or TXT file.`,
      415
    );
  }

  // Magic-byte sniffing
  const isPdf = startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
  const isZip =
    startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]);

  if (isPdf) {
    if (ext && ext !== "pdf") {
      throw new DocumentParseError("FORMAT_MISMATCH", `File extension (.${ext}) does not match PDF content.`, 400);
    }
    return "pdf";
  }

  if (isZip) {
    if (ext && ext !== "docx") {
      throw new DocumentParseError("FORMAT_MISMATCH", `File extension (.${ext}) does not match DOCX archive content.`, 400);
    }
    return "docx";
  }

  // Reject if extension claims PDF/DOCX but magic bytes don't match
  if (ext === "pdf" || ext === "docx") {
    throw new DocumentParseError(
      "FORMAT_MISMATCH",
      `The uploaded ${label} does not appear to be a valid ${ext.toUpperCase()} file.`,
      400
    );
  }

  // Plain text check
  if (bytes.byteLength > MAX_TXT_BYTES) {
    throw new DocumentParseError(
      "FILE_TOO_LARGE",
      `Plain text ${label} uploads must be 200 KB or smaller.`,
      413
    );
  }

  // Reject binary payloads containing null bytes
  const sampleLen = Math.min(bytes.byteLength, 4096);
  let controlBytes = 0;
  for (let i = 0; i < sampleLen; i++) {
    const b = bytes[i];
    if (b === 0x00) {
      throw new DocumentParseError(
        "UNSUPPORTED_FORMAT",
        `Unsupported binary ${label}. Please upload a text-based PDF, DOCX, or TXT file.`,
        415
      );
    }
    if (b < 0x09 || (b > 0x0d && b < 0x20)) controlBytes++;
  }
  if (sampleLen > 0 && controlBytes / sampleLen > 0.05) {
    throw new DocumentParseError(
      "UNSUPPORTED_FORMAT",
      `Unsupported binary ${label}. Please upload a text-based PDF, DOCX, or TXT file.`,
      415
    );
  }

  void contentType;
  return "txt";
}

/**
 * Parses a ZIP buffer via local file headers (with strict bounds & central-directory fallback)
 * to extract text from DOCX XML entries safely.
 */
async function extractZipEntries(bytes, targetNamesRegex) {
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const results = [];
  let totalUncompressed = 0;
  let hasMacros = false;
  let hasWordDoc = false;

  // Prefer Central Directory (End of Central Directory signature 0x06054b50) because DOCX writers
  // frequently use data descriptors (bit 3) where local header sizes are 0.
  let eocdOffset = -1;
  const searchStart = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= searchStart; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }

  const entries = [];
  if (eocdOffset >= 0) {
    const totalEntries = readUint16LE(bytes, eocdOffset + 10);
    const cdOffset = readUint32LE(bytes, eocdOffset + 16);
    if (totalEntries > MAX_ZIP_ENTRIES) {
      throw new DocumentParseError("INVALID_DOCX", "DOCX archive contains too many entries.", 400);
    }
    let pos = cdOffset;
    for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i++) {
      if (readUint32LE(bytes, pos) !== 0x02014b50) break;
      const method = readUint16LE(bytes, pos + 10);
      const compSize = readUint32LE(bytes, pos + 20);
      const uncompSize = readUint32LE(bytes, pos + 24);
      const nameLen = readUint16LE(bytes, pos + 28);
      const extraLen = readUint16LE(bytes, pos + 30);
      const commentLen = readUint16LE(bytes, pos + 32);
      const localHeaderOffset = readUint32LE(bytes, pos + 42);
      if (pos + 46 + nameLen > bytes.length) break;
      const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
      entries.push({ name, method, compSize, uncompSize, localHeaderOffset });
      pos += 46 + nameLen + extraLen + commentLen;
    }
  } else {
    // Fallback: sequential Local File Header walk
    let pos = 0;
    let count = 0;
    while (pos + 30 <= bytes.length && count < MAX_ZIP_ENTRIES) {
      if (readUint32LE(bytes, pos) !== 0x04034b50) break;
      const method = readUint16LE(bytes, pos + 8);
      const compSize = readUint32LE(bytes, pos + 18);
      const uncompSize = readUint32LE(bytes, pos + 22);
      const nameLen = readUint16LE(bytes, pos + 26);
      const extraLen = readUint16LE(bytes, pos + 28);
      const name = decoder.decode(bytes.subarray(pos + 30, pos + 30 + nameLen));
      entries.push({ name, method, compSize, uncompSize, localHeaderOffset: pos });
      pos += 30 + nameLen + extraLen + compSize;
      count++;
    }
  }

  for (const entry of entries) {
    const lowerName = entry.name.toLowerCase();
    if (lowerName.includes("vbaproject") || lowerName.endsWith(".bin")) {
      if (lowerName.includes("vbaproject")) hasMacros = true;
    }
    if (lowerName === "word/document.xml") hasWordDoc = true;
  }

  if (hasMacros) {
    throw new DocumentParseError(
      "MACROS_NOT_ALLOWED",
      "Macro-enabled Word documents are not allowed. Please upload a clean .docx or .pdf file.",
      415
    );
  }
  if (!hasWordDoc) {
    throw new DocumentParseError(
      "INVALID_DOCX",
      "Uploaded archive is not a valid DOCX document (missing word/document.xml).",
      400
    );
  }

  for (const entry of entries) {
    if (!targetNamesRegex.test(entry.name)) continue;
    if (entry.uncompSize > MAX_UNCOMPRESSED_ENTRY_BYTES) {
      throw new DocumentParseError("DECOMPRESSED_TOO_LARGE", "DOCX content exceeds safety size limit.", 413);
    }
    const lh = entry.localHeaderOffset;
    if (lh + 30 > bytes.length || readUint32LE(bytes, lh) !== 0x04034b50) continue;
    const nameLen = readUint16LE(bytes, lh + 26);
    const extraLen = readUint16LE(bytes, lh + 28);
    const dataStart = lh + 30 + nameLen + extraLen;
    const dataEnd = dataStart + entry.compSize;
    if (dataEnd > bytes.length) {
      throw new DocumentParseError("INVALID_DOCX", "Corrupted DOCX archive structure.", 400);
    }
    const rawSlice = bytes.subarray(dataStart, dataEnd);
    let inflated;
    if (entry.method === 0) {
      if (rawSlice.byteLength > MAX_UNCOMPRESSED_ENTRY_BYTES) {
        throw new DocumentParseError("DECOMPRESSED_TOO_LARGE", "DOCX content exceeds safety size limit.", 413);
      }
      inflated = rawSlice;
    } else if (entry.method === 8) {
      inflated = await inflateWithLimit(rawSlice, "deflate-raw", MAX_UNCOMPRESSED_ENTRY_BYTES);
    } else {
      continue;
    }
    totalUncompressed += inflated.byteLength;
    if (totalUncompressed > MAX_UNCOMPRESSED_TOTAL_BYTES) {
      throw new DocumentParseError("DECOMPRESSED_TOO_LARGE", "DOCX content expands beyond safety limit.", 413);
    }
    results.push({ name: entry.name, content: decoder.decode(inflated) });
  }

  return results;
}

function xmlToPlainText(xml = "") {
  const withBreaks = String(xml || "")
    .replace(/<w:tab\b[^>]*\/?>/gi, "\t")
    .replace(/<w:br\b[^>]*\/?>/gi, "\n")
    .replace(/<w:cr\b[^>]*\/?>/gi, "\n")
    .replace(/<\/w:p>/gi, "\n")
    .replace(/<\/w:tr>/gi, "\n")
    .replace(/<\/w:tc>/gi, " | ")
    .replace(/<[^>]+>/g, "");
  return decodeXmlEntities(withBreaks);
}

/**
 * Extracts text from a DOCX buffer in pure JS.
 */
export async function extractTextFromDocx(bytes) {
  const xmlEntries = await extractZipEntries(
    bytes,
    /^word\/(?:document|header\d*|footer\d*)\.xml$/i
  );
  // Put headers first, then main body document.xml, then footers
  xmlEntries.sort((a, b) => {
    const rank = (n) =>
      /header/i.test(n) ? 0 : /document\.xml$/i.test(n) ? 1 : 2;
    return rank(a.name) - rank(b.name);
  });
  const combined = xmlEntries.map((e) => xmlToPlainText(e.content)).join("\n");
  const cleaned = sanitizeDocumentText(combined, MAX_RESUME_TEXT_CHARS);
  if (cleaned.length < 15) {
    throw new DocumentParseError(
      "EMPTY_DOCUMENT",
      "Could not extract readable text from the DOCX file. Please check the file or paste the text.",
      400
    );
  }
  return cleaned;
}

function decodePdfLiteralString(src) {
  let out = "";
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    i++;
    if (i >= src.length) break;
    const next = src[i];
    if (next === "n") out += "\n";
    else if (next === "r") out += "\r";
    else if (next === "t") out += "\t";
    else if (next === "b") out += "\b";
    else if (next === "f") out += "\f";
    else if (next === "(" || next === ")" || next === "\\") out += next;
    else if (next === "\n") continue;
    else if (next === "\r") {
      if (src[i + 1] === "\n") i++;
    } else if (/[0-7]/.test(next)) {
      let oct = next;
      if (i + 1 < src.length && /[0-7]/.test(src[i + 1])) oct += src[++i];
      if (i + 1 < src.length && /[0-7]/.test(src[i + 1])) oct += src[++i];
      const code = parseInt(oct, 8);
      if (code >= 32 || code === 9 || code === 10) out += String.fromCharCode(code);
    } else {
      out += next;
    }
  }
  return out;
}

function decodePdfHexString(hexRaw) {
  const hex = hexRaw.replace(/[^0-9a-fA-F]/g, "");
  if (!hex) return "";
  const padded = hex.length % 2 === 1 ? `${hex}0` : hex;
  const bytes = new Uint8Array(padded.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(padded.slice(i * 2, i * 2 + 2), 16);
  }
  // UTF-16BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = "";
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      const code = (bytes[i] << 8) | bytes[i + 1];
      if (code >= 32 || code === 9 || code === 10) out += String.fromCharCode(code);
    }
    return out;
  }
  // Latin-1 / ASCII fallback
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b >= 160) {
      out += String.fromCharCode(b);
    }
  }
  return out;
}

/**
 * Extracts text operators (Tj, TJ, ', ") from a decompressed PDF content stream.
 */
function parsePdfContentStream(content = "") {
  const pieces = [];
  // Focus on BT...ET text blocks; if none exist, scan entire content safely
  const blocks = [];
  const btRegex = /\bBT\b([\s\S]*?)\bET\b/g;
  let m;
  while ((m = btRegex.exec(content)) !== null) {
    blocks.push(m[1]);
  }
  if (blocks.length === 0) return "";

  for (const block of blocks) {
    // Parse token-by-token within BT...ET to handle nested parentheses in literal strings
    // Track Y position for Tm/Td/TD so horizontal positioning on the same line inserts a space instead of a newline
    let i = 0;
    let currentLine = "";
    let lastTmY = null;
    while (i < block.length) {
      const ch = block[i];
      if (ch === "(") {
        let depth = 1;
        let j = i + 1;
        while (j < block.length && depth > 0) {
          if (block[j] === "\\") {
            j += 2;
            continue;
          }
          if (block[j] === "(") depth++;
          else if (block[j] === ")") depth--;
          j++;
        }
        const literal = block.slice(i + 1, Math.max(i + 1, j - 1));
        const decoded = decodePdfLiteralString(literal);
        const tail = block.slice(j, j + 10);
        if (/^\s*(?:Tj|'|")/.test(tail)) {
          currentLine += decoded;
          if (/^\s*['"]/.test(tail)) {
            pieces.push(currentLine.trim());
            currentLine = "";
          }
        } else {
          // Part of a TJ array element
          currentLine += decoded;
        }
        i = j;
        continue;
      }
      if (ch === "<" && block[i + 1] !== "<") {
        const end = block.indexOf(">", i + 1);
        if (end > i) {
          const decoded = decodePdfHexString(block.slice(i + 1, end));
          currentLine += decoded;
          i = end + 1;
          continue;
        }
      }
      // Check TJ kerning adjustments (negative large number = word space)
      if (ch === "-" && /[0-9]/.test(block[i + 1] || "")) {
        const numMatch = block.slice(i).match(/^-(\d+(?:\.\d+)?)/);
        if (numMatch && Number(numMatch[1]) >= 100) {
          if (currentLine && !currentLine.endsWith(" ")) currentLine += " ";
        }
        i += numMatch ? numMatch[0].length : 1;
        continue;
      }
      // Line break operators: T*, Td, TD, Tm (only newline on vertical change for Tm/Td/TD)
      if (ch === "T" && (block[i + 1] === "*" || block[i + 1] === "d" || block[i + 1] === "D" || block[i + 1] === "m")) {
        const op = block[i + 1];
        const nextChar = block[i + 2] || " ";
        if (/[\s\/\(\[<]/.test(nextChar) || i + 2 >= block.length) {
          let isSameLine = false;
          if (op === "m") {
            const prefix = block.slice(Math.max(0, i - 64), i).trim();
            const nums = prefix.match(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
            if (nums) {
              const yVal = Number(nums[6]);
              if (lastTmY !== null && Math.abs(yVal - lastTmY) < 2) {
                isSameLine = true;
              }
              lastTmY = yVal;
            }
          } else if (op === "d" || op === "D") {
            const prefix = block.slice(Math.max(0, i - 40), i).trim();
            const nums = prefix.match(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
            if (nums && Math.abs(Number(nums[2])) < 2) {
              isSameLine = true;
            }
          }

          if (isSameLine) {
            if (currentLine && !currentLine.endsWith(" ")) currentLine += " ";
          } else if (currentLine.trim()) {
            pieces.push(currentLine.trim());
            currentLine = "";
          } else {
            pieces.push("");
          }
          i += 2;
          continue;
        }
      }
      i++;
    }
    if (currentLine.trim()) {
      pieces.push(currentLine.trim());
    }
  }
  return pieces.join("\n");
}

function findAsciiSubarray(bytes, needle, fromIndex = 0) {
  const nLen = needle.length;
  const maxStart = bytes.length - nLen;
  for (let i = fromIndex; i <= maxStart; i++) {
    let ok = true;
    for (let j = 0; j < nLen; j++) {
      if (bytes[i + j] !== needle.charCodeAt(j)) {
        ok = false;
        break;
      }
    }
    if (ok) return i;
  }
  return -1;
}

/**
 * Extracts text from a PDF buffer in pure JS (handles uncompressed and FlateDecode streams).
 */
export async function extractTextFromPdf(bytes) {
  const latinDecoder = new TextDecoder("latin1");
  const headerPreview = latinDecoder.decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
  const trailerPreview = latinDecoder.decode(bytes.subarray(Math.max(0, bytes.length - 65536)));

  if (/\/Encrypt\s+(?:\d+\s+\d+\s+R|<<)/.test(headerPreview) || /\/Encrypt\s+(?:\d+\s+\d+\s+R|<<)/.test(trailerPreview)) {
    throw new DocumentParseError(
      "ENCRYPTED_PDF",
      "Password-protected or encrypted PDFs cannot be parsed. Please export an unprotected PDF or upload a DOCX/TXT file.",
      400
    );
  }

  const extractedChunks = [];
  let totalUncompressed = 0;
  let cursor = 0;
  let streamsChecked = 0;

  while (cursor < bytes.length && streamsChecked < 180) {
    const streamPos = findAsciiSubarray(bytes, "stream", cursor);
    if (streamPos < 0) break;
    // Verify it's not "endstream"
    if (streamPos >= 3 && bytes[streamPos - 3] === 101 && bytes[streamPos - 2] === 110 && bytes[streamPos - 1] === 100) {
      cursor = streamPos + 6;
      continue;
    }

    const afterKeyword = streamPos + 6;
    let dataStart = afterKeyword;
    if (bytes[dataStart] === 0x0d && bytes[dataStart + 1] === 0x0a) dataStart += 2;
    else if (bytes[dataStart] === 0x0a || bytes[dataStart] === 0x0d) dataStart += 1;
    else {
      cursor = afterKeyword;
      continue;
    }

    const endPos = findAsciiSubarray(bytes, "endstream", dataStart);
    if (endPos < 0) break;
    let dataEnd = endPos;
    if (dataEnd > dataStart && bytes[dataEnd - 1] === 0x0a) dataEnd--;
    if (dataEnd > dataStart && bytes[dataEnd - 1] === 0x0d) dataEnd--;

    const dictSlice = latinDecoder.decode(bytes.subarray(Math.max(0, streamPos - 350), streamPos));
    const isFlate = /\/FlateDecode\b|\/Fl\b/.test(dictSlice);
    const isImage = /\/Subtype\s*\/Image\b/.test(dictSlice);
    const isFont = /\/Subtype\s*\/Type1C\b|\/Length1\b/.test(dictSlice);
    const streamBytes = bytes.subarray(dataStart, dataEnd);

    cursor = endPos + 9;
    streamsChecked++;
    if (isImage || isFont || streamBytes.byteLength === 0) continue;

    let decodedContent = "";
    if (isFlate) {
      try {
        const inflated = await inflateWithLimit(streamBytes, "deflate", MAX_UNCOMPRESSED_ENTRY_BYTES);
        totalUncompressed += inflated.byteLength;
        if (totalUncompressed > MAX_UNCOMPRESSED_TOTAL_BYTES) {
          throw new DocumentParseError("DECOMPRESSED_TOO_LARGE", "PDF content expands beyond safety limit.", 413);
        }
        decodedContent = latinDecoder.decode(inflated);
      } catch (err) {
        if (err instanceof DocumentParseError) throw err;
        try {
          const inflatedRaw = await inflateWithLimit(streamBytes, "deflate-raw", MAX_UNCOMPRESSED_ENTRY_BYTES);
          totalUncompressed += inflatedRaw.byteLength;
          decodedContent = latinDecoder.decode(inflatedRaw);
        } catch {
          continue;
        }
      }
    } else {
      decodedContent = latinDecoder.decode(streamBytes);
    }

    const textFromStream = parsePdfContentStream(decodedContent);
    if (textFromStream && textFromStream.trim().length > 0) {
      extractedChunks.push(textFromStream);
    }
  }

  let cleaned = sanitizeDocumentText(extractedChunks.join("\n"), MAX_RESUME_TEXT_CHARS);

  // If no standard BT/ET operators produced text, try reading plain readable ASCII runs in PDF objects
  if (cleaned.replace(/[^a-zA-Z0-9]/g, "").length < 20) {
    const fallbackText = parsePdfContentStream(latinDecoder.decode(bytes));
    const alt = sanitizeDocumentText(fallbackText, MAX_RESUME_TEXT_CHARS);
    if (alt.replace(/[^a-zA-Z0-9]/g, "").length > cleaned.replace(/[^a-zA-Z0-9]/g, "").length) {
      cleaned = alt;
    }
  }

  if (cleaned.replace(/[^a-zA-Z0-9]/g, "").length < 20) {
    throw new DocumentParseError(
      "SCANNED_OR_EMPTY_PDF",
      "Could not extract readable text from this PDF (it may be scanned or image-only). Please upload a text-based PDF, DOCX, or TXT file.",
      400
    );
  }

  return cleaned;
}

/**
 * Extracts text from a validated UTF-8 plain text upload.
 */
export function extractTextFromTxt(bytes, maxChars = MAX_RESUME_TEXT_CHARS) {
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const cleaned = sanitizeDocumentText(decoder.decode(bytes), maxChars);
  if (cleaned.replace(/[^a-zA-Z0-9]/g, "").length < 10) {
    throw new DocumentParseError("EMPTY_DOCUMENT", "The uploaded text file does not contain enough readable text.", 400);
  }
  return cleaned;
}

/**
 * Unified secure entry point to validate and parse an uploaded File/Blob/Uint8Array.
 * Raw bytes are NEVER returned, stored, or logged.
 */
export async function parseUploadedDocument({ bytes, filename = "", contentType = "", label = "resume", maxChars = MAX_RESUME_TEXT_CHARS }) {
  const format = detectAndValidateFileFormat(bytes, filename, contentType, label);
  let text = "";
  if (format === "pdf") {
    text = await extractTextFromPdf(bytes);
  } else if (format === "docx") {
    text = await extractTextFromDocx(bytes);
  } else {
    text = extractTextFromTxt(bytes, maxChars);
  }
  return {
    format,
    text: sanitizeDocumentText(text, maxChars),
    byteSize: bytes.byteLength,
    charCount: text.length,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
