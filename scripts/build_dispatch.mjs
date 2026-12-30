/**
 * Branch-Aware Cloudflare Pages Build Dispatcher for PrepSpaces.
 *
 * Reads Cloudflare Pages' `CF_PAGES_BRANCH` environment variable and routes deterministically:
 *   - `main`           -> `npm run build` (strict production: api.prepspaces.com)
 *   - `feat/dsa-arena` -> `npm run build:staging` (strict staging: prepspaces-backend-staging)
 *   - Any other/unset  -> FAIL CLOSED (exit code 1) so unknown preview branches never
 *                         accidentally build with the production API or production CSP.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const STAGING_ORIGIN = "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const PROD_ORIGIN = "https://api.prepspaces.com";

const rawBranch = (process.env.CF_PAGES_BRANCH || "").trim();
const dryRun = process.env.BUILD_DISPATCH_DRY_RUN === "1";

const ROUTES = {
  main: { mode: "production", cmd: "npm", args: ["run", "build"] },
  "feat/dsa-arena": { mode: "staging", cmd: "npm", args: ["run", "build:staging"] },
};

const route = ROUTES[rawBranch];

if (!route) {
  console.error(`[build:dispatch] FAIL-CLOSED: Unrecognized or missing CF_PAGES_BRANCH=${JSON.stringify(rawBranch)}.`);
  console.error(`[build:dispatch] Supported branches:`);
  console.error(`  - main           -> production build (${PROD_ORIGIN})`);
  console.error(`  - feat/dsa-arena -> staging build (${STAGING_ORIGIN})`);
  console.error(`[build:dispatch] Refusing to default to production for an unknown branch.`);
  process.exit(1);
}

console.log(`[build:dispatch] CF_PAGES_BRANCH=${rawBranch} -> mode=${route.mode} (${route.cmd} ${route.args.join(" ")})`);

if (dryRun) {
  console.log(`[build:dispatch] Dry-run enabled; exiting 0 without building.`);
  process.exit(0);
}

const buildEnv = { ...process.env };
if (route.mode === "production") {
  // Never let a stray staging env var leak into a production build on `main`
  if (buildEnv.VITE_API_BASE_URL && buildEnv.VITE_API_BASE_URL.includes("staging")) {
    console.error(`[build:dispatch] ABORT: Staging VITE_API_BASE_URL detected on main branch!`);
    process.exit(1);
  }
  delete buildEnv.VITE_API_BASE_URL;
  delete buildEnv.VITE_API_URL;
  buildEnv.VITE_ENVIRONMENT = "production";
} else {
  // Explicitly enforce staging API origin on both env var names read by the frontend
  buildEnv.VITE_API_BASE_URL = STAGING_ORIGIN;
  buildEnv.VITE_API_URL = STAGING_ORIGIN;
  buildEnv.VITE_ENVIRONMENT = "staging";
}

const res = spawnSync(route.cmd, route.args, {
  cwd: rootDir,
  env: buildEnv,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

// Post-build CSP + runtime API origin verification
const distHeaders = fs.readFileSync(path.join(rootDir, "dist", "_headers"), "utf8");
const cspLine = distHeaders.split(/\r?\n/).find((l) => l.includes("Content-Security-Policy:")) || "";
const connectSrc = (cspLine.match(/connect-src[^;]+/) || [""])[0];
const scriptSrc = (cspLine.match(/script-src[^;]+/) || [""])[0];
const workerSrc = (cspLine.match(/worker-src[^;]+/) || [""])[0];

if (scriptSrc.includes("'unsafe-eval'") || scriptSrc.includes("'unsafe-inline'")) {
  console.error("[build:dispatch] FAIL: Insecure script-src directive detected.");
  process.exit(1);
}
if (!workerSrc.includes("'self'") || !workerSrc.includes("blob:")) {
  console.error("[build:dispatch] FAIL: Required worker-src 'self' blob: directive missing.");
  process.exit(1);
}

const assetsDir = path.join(rootDir, "dist", "assets");
const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith(".js"));
const hasOriginInBundle = (origin) =>
  jsFiles.some((f) => fs.readFileSync(path.join(assetsDir, f), "utf8").includes(origin));

if (route.mode === "production") {
  if (!connectSrc.includes(PROD_ORIGIN) || connectSrc.includes(STAGING_ORIGIN)) {
    console.error(`[build:dispatch] FAIL: Production CSP connect-src invalid: ${connectSrc}`);
    process.exit(1);
  }
  if (hasOriginInBundle(STAGING_ORIGIN)) {
    console.error(`[build:dispatch] FAIL: Staging origin leaked into production bundle!`);
    process.exit(1);
  }
  console.log(`[build:dispatch] VERIFIED PRODUCTION BUILD: connect-src=${PROD_ORIGIN}, zero staging origins in bundle/CSP.`);
} else {
  if (!connectSrc.includes(STAGING_ORIGIN) || connectSrc.includes(PROD_ORIGIN)) {
    console.error(`[build:dispatch] FAIL: Staging CSP connect-src invalid: ${connectSrc}`);
    process.exit(1);
  }
  if (!hasOriginInBundle(STAGING_ORIGIN)) {
    console.error(`[build:dispatch] FAIL: Staging API origin missing from compiled JS bundle!`);
    process.exit(1);
  }
  console.log(`[build:dispatch] VERIFIED STAGING BUILD: connect-src=${STAGING_ORIGIN} (no prod API, no wildcards), staging origin compiled into JS bundle.`);
}
