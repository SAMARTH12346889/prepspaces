/**
 * Staging-only CSP override script.
 * Patches ONLY dist/_headers after `npm run build` so Cloudflare Pages staging
 * previews can connect to the staging Worker origin WITHOUT ever altering
 * production public/_headers.
 */
import fs from "node:fs";
import path from "node:path";

const STAGING_WORKER_ORIGIN = "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const distHeadersPath = path.resolve(process.cwd(), "dist", "_headers");

if (!fs.existsSync(distHeadersPath)) {
  console.error(`[patch_staging_headers] Missing ${distHeadersPath}. Run \`npm run build\` first.`);
  process.exit(1);
}

const original = fs.readFileSync(distHeadersPath, "utf8");
if (original.includes(STAGING_WORKER_ORIGIN)) {
  console.log("[patch_staging_headers] dist/_headers already allows staging Worker origin.");
  process.exit(0);
}

const updated = original.replace(
  /connect-src 'self' https:\/\/api\.prepspaces\.com/,
  `connect-src 'self' https://api.prepspaces.com ${STAGING_WORKER_ORIGIN}`
);

if (updated === original) {
  console.error("[patch_staging_headers] Could not locate connect-src directive in dist/_headers.");
  process.exit(1);
}

fs.writeFileSync(distHeadersPath, updated, "utf8");
console.log(`[patch_staging_headers] Patched dist/_headers (staging only) to allow ${STAGING_WORKER_ORIGIN}.`);
