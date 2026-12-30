/**
 * PrepSpaces DSA Arena — Minimal Native ARM64 Execution Runner (upstream ioi/isolate v2.7 + cgroup v2).
 *
 * Security invariants:
 * - Zero external npm dependencies (Node 22 stdlib only).
 * - Requires timing-safe `X-Runner-Token` header (>=24 chars env var; fails closed 503 if unset).
 * - Separate `isolate --cg` sandboxes for COMPILATION and EXECUTION (always cleaned up in `finally`
 *   plus startup stale-box sweep & SIGTERM/SIGINT graceful shutdown).
 * - Network disabled inside student sandboxes (never passes `--share-net`).
 * - Fresh CPU, wall-time, extra-time, cgroup v2 memory (`--cg-mem` + `--cg-timing`), stack,
 *   file-size, open-files, and process limits applied on EVERY `isolate --run`.
 * - Symlink-attack defense: checks `lstatSync().isFile()` and opens with `O_NOFOLLOW` before
 *   reading stdout/stderr or copying compiled artifacts out of any sandbox.
 * - Zero shell strings (`execFile` only). Constant internal filenames only (zero student paths).
 * - Never passes `--full-env`; `RUNNER_AUTH_TOKEN` is never injected into any sandbox.
 */
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "127.0.0.1";
const AUTH_TOKEN = String(process.env.RUNNER_AUTH_TOKEN || "").trim();
const MAX_CONCURRENT = Math.max(1, Math.min(8, Number(process.env.MAX_CONCURRENT_BOXES || 2)));
const USE_CG = String(process.env.ISOLATE_CG || "true").toLowerCase() !== "false";
const MAX_BODY_BYTES = 256 * 1024;
const MAX_SOURCE_BYTES = 64 * 1024;
const MAX_STDIN_BYTES = 64 * 1024;
const MAX_OUTPUT_BYTES = 64 * 1024;
const TOTAL_BOXES = MAX_CONCURRENT * 2;
const O_RDONLY = fs.constants.O_RDONLY;
const O_NOFOLLOW = fs.constants.O_NOFOLLOW || 0;

const SUPPORTED = new Set(["python", "java", "cpp", "javascript"]);
const freeBoxes = Array.from({ length: TOTAL_BOXES }, (_, i) => i);
const waitQueue = [];

async function acquireBox() {
  if (freeBoxes.length > 0) return freeBoxes.pop();
  return new Promise((resolve) => waitQueue.push(resolve));
}
function releaseBox(id) {
  if (waitQueue.length > 0) waitQueue.shift()(id);
  else freeBoxes.push(id);
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  if (ba.length !== bb.length || ba.length === 0) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function b64Decode(s) {
  if (!s || typeof s !== "string") return Buffer.alloc(0);
  return Buffer.from(s, "base64");
}
function b64Encode(buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf || ""), "utf8");
  return b.subarray(0, MAX_OUTPUT_BYTES).toString("base64");
}

/**
 * Safely reads at most `maxBytes` from a regular file inside a sandbox,
 * refusing symlinks (`lstatSync` + `O_NOFOLLOW`) to prevent host file exfiltration.
 */
function readRegularFileSafe(filePath, maxBytes = MAX_OUTPUT_BYTES) {
  let fd = null;
  try {
    const st = fs.lstatSync(filePath);
    if (!st.isFile() || st.isSymbolicLink()) return Buffer.alloc(0);
    fd = fs.openSync(filePath, O_RDONLY | O_NOFOLLOW);
    const toRead = Math.min(st.size, maxBytes);
    const buf = Buffer.alloc(toRead);
    const read = fs.readSync(fd, buf, 0, toRead, 0);
    return buf.subarray(0, read);
  } catch {
    return Buffer.alloc(0);
  } finally {
    if (fd !== null) try { fs.closeSync(fd); } catch {}
  }
}

/**
 * Safely copies only regular (non-symlink) files matching a predicate out of a compile sandbox.
 */
function copyRegularFileSafe(srcPath, dstPath, maxBytes = 16 * 1024 * 1024) {
  const st = fs.lstatSync(srcPath);
  if (!st.isFile() || st.isSymbolicLink() || st.size > maxBytes) {
    throw new Error("Refusing unsafe artifact file from compile sandbox.");
  }
  const fd = fs.openSync(srcPath, O_RDONLY | O_NOFOLLOW);
  try {
    const buf = Buffer.alloc(st.size);
    fs.readSync(fd, buf, 0, st.size, 0);
    fs.writeFileSync(dstPath, buf, { flag: "wx" });
  } finally {
    fs.closeSync(fd);
  }
}

function parseMeta(text) {
  const meta = {};
  for (const line of String(text || "").split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx > 0) meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return meta;
}

function clamp(n, min, max, fallback) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function cgArgs() {
  return USE_CG ? ["--cg"] : [];
}

async function isolateInit(boxId) {
  // Always clean up any residual state before initializing a fresh box.
  await isolateCleanup(boxId);
  const { stdout } = await execFileAsync("isolate", [...cgArgs(), `--box-id=${boxId}`, "--init"], { timeout: 10_000 });
  return stdout.trim();
}
async function isolateCleanup(boxId) {
  await execFileAsync("isolate", [...cgArgs(), `--box-id=${boxId}`, "--cleanup"], { timeout: 10_000 }).catch(() => {});
}
async function cleanupAllBoxes() {
  await Promise.all(Array.from({ length: TOTAL_BOXES }, (_, i) => isolateCleanup(i)));
}

async function runInsideBox({ boxId, boxDir, metaFile, stdinPath, cmdArgs, cpuSec, wallSec, memKb, stackKb, fsizeKb, procs, envVars = [] }) {
  // Fresh resource limits applied explicitly on EVERY `isolate --run` invocation.
  const args = [
    ...cgArgs(),
    ...(USE_CG ? ["--cg-timing"] : []),
    `--box-id=${boxId}`,
    `--meta=${metaFile}`,
    `--time=${cpuSec}`,
    `--extra-time=0.5`,
    `--wall-time=${wallSec}`,
    ...(USE_CG ? [`--cg-mem=${memKb}`] : [`--mem=${memKb}`]),
    `--stack=${stackKb}`,
    `--fsize=${fsizeKb}`,
    `--open-files=64`,
    `--processes=${procs}`,
    "--stdout=stdout.txt",
    "--stderr=stderr.txt",
    "--env=PATH=/usr/local/bin:/usr/bin:/bin",
    "--env=HOME=/box",
    ...envVars.map((e) => `--env=${e}`),
    ...(stdinPath ? [`--stdin=${path.basename(stdinPath)}`] : []),
    "--run",
    "--",
    ...cmdArgs,
  ];
  try {
    await execFileAsync("isolate", args, { timeout: (wallSec + 5) * 1000 });
  } catch {
    // Non-zero exit from sandboxed program is normal; rely on isolate meta file.
  }
  const meta = fs.existsSync(metaFile) ? parseMeta(readRegularFileSafe(metaFile, 16 * 1024).toString("utf8")) : {};
  const stdout = readRegularFileSafe(path.join(boxDir, "box", "stdout.txt"), MAX_OUTPUT_BYTES);
  const stderr = readRegularFileSafe(path.join(boxDir, "box", "stderr.txt"), MAX_OUTPUT_BYTES);
  return { meta, stdout, stderr };
}

function classifyExec(meta, stderrText = "") {
  if (meta.status === "TO") return "time_limit_exceeded";
  if (meta.status === "XX") return "internal_execution_error";
  if (meta["cg-oom-killed"] === "1") return "memory_limit_exceeded";
  if (meta.status === "SG" || meta.status === "RE") {
    const low = stderrText.toLowerCase();
    if (low.includes("out of memory") || low.includes("memoryerror") || low.includes("bad_alloc") || low.includes("heap")) {
      return "memory_limit_exceeded";
    }
    return "runtime_error";
  }
  if (!meta.status && meta.exitcode === "0") return "accepted";
  return meta.exitcode && meta.exitcode !== "0" ? "runtime_error" : "internal_execution_error";
}

async function handleExecute(payload) {
  const language = String(payload.language || "").toLowerCase();
  if (!SUPPORTED.has(language)) {
    return { statusCode: 400, body: { ok: false, verdict: "internal_execution_error", errorMessage: `Unsupported language: ${language}` } };
  }
  const sourceBuf = b64Decode(payload.sourceCodeBase64);
  const stdinBuf = b64Decode(payload.stdinBase64);
  if (sourceBuf.length === 0 || sourceBuf.length > MAX_SOURCE_BYTES) {
    return { statusCode: 400, body: { ok: false, verdict: "internal_execution_error", errorMessage: "Invalid source size." } };
  }
  if (stdinBuf.length > MAX_STDIN_BYTES) {
    return { statusCode: 400, body: { ok: false, verdict: "internal_execution_error", errorMessage: "Invalid stdin size." } };
  }

  const cpuSec = clamp(payload.cpuTimeLimitSec, 0.5, 10, 2);
  const wallSec = clamp(payload.wallTimeLimitSec, 1, 15, 5);
  const memKb = Math.round(clamp(payload.memoryLimitKb, 16384, 524288, 262144));
  const stackKb = Math.round(clamp(payload.stackLimitKb, 8192, 131072, 65536));
  const fsizeKb = Math.round(clamp(payload.maxFileSizeKb, 128, 4096, 1024));
  const procs = Math.round(clamp(payload.maxProcesses, 1, 64, 32));
  const jobId = `iso_${crypto.randomBytes(8).toString("hex")}`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ps_iso_"));
  let compileBoxId = null;
  let execBoxId = null;
  let artifactPath = null;

  try {
    // ── Phase 1: Compilation in a SEPARATE sandbox (Java & C++ only) ──
    if (language === "java" || language === "cpp") {
      compileBoxId = await acquireBox();
      const cBoxDir = await isolateInit(compileBoxId);
      const cWork = path.join(cBoxDir, "box");
      const cMeta = path.join(tmpDir, "compile.meta");

      if (language === "java") {
        fs.writeFileSync(path.join(cWork, "Main.java"), sourceBuf);
        const cRes = await runInsideBox({
          boxId: compileBoxId, boxDir: cBoxDir, metaFile: cMeta, stdinPath: null,
          cmdArgs: ["/usr/bin/javac", "-encoding", "UTF-8", "Main.java"],
          cpuSec: 10, wallSec: 15, memKb: 524288, stackKb: 65536, fsizeKb: 16384, procs: 64,
        });
        if (cRes.meta.exitcode !== "0" || cRes.meta.status) {
          return {
            statusCode: 200,
            body: {
              ok: true, providerJobId: jobId, verdict: "compilation_error",
              stdoutBase64: "", stderrBase64: "", compileOutputBase64: b64Encode(cRes.stderr.length ? cRes.stderr : cRes.stdout),
              runtimeMs: null, memoryKb: null,
            },
          };
        }
        artifactPath = path.join(tmpDir, "classes");
        fs.mkdirSync(artifactPath);
        for (const f of fs.readdirSync(cWork)) {
          if (/^[A-Za-z0-9_$]+\.class$/.test(f)) {
            copyRegularFileSafe(path.join(cWork, f), path.join(artifactPath, f), 8 * 1024 * 1024);
          }
        }
      } else {
        fs.writeFileSync(path.join(cWork, "main.cpp"), sourceBuf);
        const cRes = await runInsideBox({
          boxId: compileBoxId, boxDir: cBoxDir, metaFile: cMeta, stdinPath: null,
          cmdArgs: ["/usr/bin/g++", "-O2", "-std=c++17", "-o", "main", "main.cpp"],
          cpuSec: 10, wallSec: 15, memKb: 524288, stackKb: 65536, fsizeKb: 16384, procs: 32,
        });
        if (cRes.meta.exitcode !== "0" || cRes.meta.status) {
          return {
            statusCode: 200,
            body: {
              ok: true, providerJobId: jobId, verdict: "compilation_error",
              stdoutBase64: "", stderrBase64: "", compileOutputBase64: b64Encode(cRes.stderr.length ? cRes.stderr : cRes.stdout),
              runtimeMs: null, memoryKb: null,
            },
          };
        }
        artifactPath = path.join(tmpDir, "main");
        copyRegularFileSafe(path.join(cWork, "main"), artifactPath, 16 * 1024 * 1024);
        fs.chmodSync(artifactPath, 0o755);
      }
      await isolateCleanup(compileBoxId);
      releaseBox(compileBoxId);
      compileBoxId = null;
    }

    // ── Phase 2: Execution in a CLEAN, NETWORK-DISABLED sandbox ──
    execBoxId = await acquireBox();
    const eBoxDir = await isolateInit(execBoxId);
    const eWork = path.join(eBoxDir, "box");
    const eMeta = path.join(tmpDir, "exec.meta");
    const stdinFile = path.join(eWork, "stdin.txt");
    fs.writeFileSync(stdinFile, stdinBuf);

    let cmdArgs = [];
    let execMemKb = memKb;
    let execProcs = procs;
    if (language === "python") {
      fs.writeFileSync(path.join(eWork, "main.py"), sourceBuf);
      cmdArgs = ["/usr/bin/python3", "-I", "main.py"];
    } else if (language === "javascript") {
      fs.writeFileSync(path.join(eWork, "main.js"), sourceBuf);
      cmdArgs = ["/usr/bin/node", "main.js"];
      execMemKb = Math.max(memKb, 262144);
      execProcs = Math.max(procs, 32);
    } else if (language === "java") {
      for (const f of fs.readdirSync(artifactPath)) {
        copyRegularFileSafe(path.join(artifactPath, f), path.join(eWork, f), 8 * 1024 * 1024);
      }
      const xmxMb = Math.max(64, Math.min(384, Math.floor(memKb / 1024)));
      cmdArgs = ["/usr/bin/java", `-Xmx${xmxMb}m`, "-Djava.security.manager=disallow", "Main"];
      execMemKb = Math.max(memKb, 524288);
      execProcs = Math.max(procs, 64);
    } else {
      copyRegularFileSafe(artifactPath, path.join(eWork, "main"), 16 * 1024 * 1024);
      fs.chmodSync(path.join(eWork, "main"), 0o755);
      cmdArgs = ["./main"];
    }

    const eRes = await runInsideBox({
      boxId: execBoxId, boxDir: eBoxDir, metaFile: eMeta, stdinPath: stdinFile,
      cmdArgs, cpuSec, wallSec, memKb: execMemKb, stackKb, fsizeKb, procs: execProcs,
    });
    const stderrText = eRes.stderr.toString("utf8");
    const verdict = classifyExec(eRes.meta, stderrText);
    const runtimeMs = eRes.meta.time ? Math.round(Number(eRes.meta.time) * 1000) : null;
    const memoryKb = eRes.meta["cg-mem"] ? Number(eRes.meta["cg-mem"]) : eRes.meta["max-rss"] ? Number(eRes.meta["max-rss"]) : null;

    return {
      statusCode: 200,
      body: {
        ok: true,
        providerJobId: jobId,
        verdict,
        stdoutBase64: b64Encode(eRes.stdout),
        stderrBase64: b64Encode(eRes.stderr),
        compileOutputBase64: "",
        runtimeMs,
        memoryKb,
      },
    };
  } finally {
    if (compileBoxId !== null) {
      await isolateCleanup(compileBoxId);
      releaseBox(compileBoxId);
    }
    if (execBoxId !== null) {
      await isolateCleanup(execBoxId);
      releaseBox(execBoxId);
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function getHealth() {
  const ver = async (cmd, args) => {
    try {
      const { stdout, stderr } = await execFileAsync(cmd, args, { timeout: 4000 });
      return (stdout || stderr).trim().split(/\r?\n/)[0];
    } catch {
      return "unavailable";
    }
  };
  return {
    ok: true,
    provider: "isolate_runner",
    arch: process.arch,
    platform: process.platform,
    cgroupV2: fs.existsSync("/sys/fs/cgroup/cgroup.controllers"),
    isolate: await ver("isolate", ["--version"]),
    languages: {
      python: await ver("python3", ["--version"]),
      java: await ver("javac", ["-version"]),
      cpp: await ver("g++", ["--version"]),
      javascript: await ver("node", ["--version"]),
    },
  };
}

const server = http.createServer(async (req, res) => {
  const send = (status, obj) => {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(obj));
  };

  if (AUTH_TOKEN.length < 24) {
    return send(503, { ok: false, error: "RUNNER_AUTH_TOKEN is not configured securely." });
  }
  const provided = String(req.headers["x-runner-token"] || "").trim();
  if (!provided) return send(401, { ok: false, error: "Unauthorized" });
  if (!safeEqual(provided, AUTH_TOKEN)) return send(403, { ok: false, error: "Forbidden" });

  if (req.method === "GET" && req.url === "/health") {
    return send(200, await getHealth());
  }
  if (req.method === "POST" && req.url === "/execute") {
    let total = 0;
    const chunks = [];
    for await (const chunk of req) {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) return send(413, { ok: false, error: "Payload too large" });
      chunks.push(chunk);
    }
    let payload;
    try { payload = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { return send(400, { ok: false, error: "Invalid JSON" }); }
    try {
      const out = await handleExecute(payload);
      return send(out.statusCode, out.body);
    } catch (err) {
      return send(500, { ok: false, verdict: "internal_execution_error", errorMessage: err?.message || "Runner error" });
    }
  }
  return send(404, { ok: false, error: "Not found" });
});

async function shutdown(sig) {
  console.log(`[isolate-arm64-runner] received ${sig}, cleaning up sandboxes...`);
  server.close();
  await cleanupAllBoxes();
  process.exit(0);
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

await cleanupAllBoxes();
server.listen(PORT, HOST, () => {
  console.log(`[isolate-arm64-runner] listening on http://${HOST}:${PORT} (arch=${process.arch}, cg=${USE_CG}, boxes=${TOTAL_BOXES})`);
});
