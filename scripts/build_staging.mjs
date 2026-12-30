/**
 * Reproducible Staging Build & CSP Configuration Script for PrepSpaces.
 *
 * Guarantees:
 *  - `public/_headers` remains strictly production-only (only `https://api.prepspaces.com`).
 *  - `dist/_headers` for staging replaces ONLY the API origin in `connect-src` with the exact
 *    validated staging backend origin (no wildcards, no production API leakage, no `unsafe-eval`).
 *  - Rejects production origins, wildcards, or insecure HTTP origins.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const DEFAULT_STAGING_API = "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const stagingApiRaw = (process.env.VITE_API_BASE_URL || DEFAULT_STAGING_API).trim().replace(/\/+$/, "");

let stagingUrl;
try {
  stagingUrl = new URL(stagingApiRaw);
} catch {
  console.error(`[build:staging] Invalid VITE_API_BASE_URL: ${stagingApiRaw}`);
  process.exit(1);
}

if (stagingUrl.protocol !== "https:") {
  console.error(`[build:staging] Staging backend URL must use HTTPS (got ${stagingUrl.protocol})`);
  process.exit(1);
}
if (stagingUrl.hostname.includes("*") || stagingApiRaw.includes("*")) {
  console.error(`[build:staging] Wildcard backend origins are forbidden: ${stagingApiRaw}`);
  process.exit(1);
}
if (stagingUrl.hostname === "api.prepspaces.com" || stagingUrl.hostname === "prepspaces.com") {
  console.error(`[build:staging] Refusing to target production origin ${stagingUrl.hostname} in staging build!`);
  process.exit(1);
}

const stagingOrigin = stagingUrl.origin;
console.log(`[build:staging] Target staging API origin: ${stagingOrigin}`);

const env = {
  ...process.env,
  VITE_API_BASE_URL: stagingOrigin,
  VITE_API_URL: stagingOrigin,
  VITE_ENVIRONMENT: "staging",
};

const run = (cmd, args) => {
  const res = spawnSync(cmd, args, { cwd: rootDir, env, stdio: "inherit", shell: process.platform === "win32" });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
};

run("npx", ["vite", "build"]);
run("node", ["scripts/prerender.js"]);

// Apply staging-only CSP connect-src strictly to dist/_headers (NEVER mutates public/_headers)
const publicHeadersPath = path.join(rootDir, "public", "_headers");
const distHeadersPath = path.join(rootDir, "dist", "_headers");
const prodHeaders = fs.readFileSync(publicHeadersPath, "utf8");

if (!prodHeaders.includes("https://api.prepspaces.com")) {
  console.error("[build:staging] Expected https://api.prepspaces.com in public/_headers");
  process.exit(1);
}

const stagingHeaders = prodHeaders.replace(
  "connect-src 'self' https://api.prepspaces.com",
  `connect-src 'self' ${stagingOrigin}`
);

// Defensive CSP assertions
const cspLine = stagingHeaders.split(/\r?\n/).find((l) => l.includes("Content-Security-Policy:")) || "";
const connectSrc = (cspLine.match(/connect-src[^;]+/) || [""])[0];
const scriptSrc = (cspLine.match(/script-src[^;]+/) || [""])[0];

if (!connectSrc.includes(stagingOrigin)) {
  console.error("[build:staging] Failed to inject staging origin into connect-src");
  process.exit(1);
}
if (connectSrc.includes("https://api.prepspaces.com")) {
  console.error("[build:staging] Staging connect-src must not retain production API origin");
  process.exit(1);
}
const connectTokens = connectSrc.split(/\s+/).slice(1);
const badWildcard = connectTokens.find(
  (t) =>
    t === "*" ||
    t === "https://*" ||
    t === "https://*.*" ||
    t.includes("*.workers.dev") ||
    t.includes("*.pages.dev") ||
    t.includes("prepspaces.com")
);
if (badWildcard) {
  console.error(`[build:staging] Forbidden wildcard or production origin in connect-src: ${badWildcard}`);
  process.exit(1);
}
if (scriptSrc.includes("'unsafe-eval'") || scriptSrc.includes("'unsafe-inline'")) {
  console.error("[build:staging] Insecure script-src directive detected");
  process.exit(1);
}

fs.writeFileSync(distHeadersPath, stagingHeaders, "utf8");

// Double-check public/_headers remained production-only
const prodVerify = fs.readFileSync(publicHeadersPath, "utf8");
if (prodVerify.includes(stagingOrigin)) {
  console.error("[build:staging] public/_headers was unexpectedly modified!");
  process.exit(1);
}

console.log(`[build:staging] CSP verified:`);
console.log(`  dist/_headers connect-src  -> contains ${stagingOrigin} (no prod API, no wildcards)`);
console.log(`  public/_headers connect-src -> remains strictly production-only (https://api.prepspaces.com)`);
console.log(`[build:staging] Done.`);
