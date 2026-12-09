#!/usr/bin/env node
/**
 * Admin Signups & Auth Summary Script for PrepSpaces
 *
 * Queries the Cloudflare Workers KV namespace (`PREPSPACES_DB`) configured in
 * `backend/wrangler.jsonc` to report aggregate signup counts by auth provider
 * and UTC day without exposing any user PII.
 *
 * Usage:
 *   node backend/scripts/signups_report.mjs [--json] [--daily-limit=30]
 *
 * Required env vars (loaded automatically from `backend/.env` if present):
 *   CLOUDFLARE_API_TOKEN
 *   CLOUDFLARE_ACCOUNT_ID
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, "..");

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const parsed = {};
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      parsed[key] = val;
    }
  }
  return parsed;
}

function readKvNamespaceId() {
  const wranglerPath = path.join(BACKEND_DIR, "wrangler.jsonc");
  if (!fs.existsSync(wranglerPath)) {
    throw new Error(`wrangler.jsonc not found at ${wranglerPath}`);
  }
  const raw = fs.readFileSync(wranglerPath, "utf8");
  const stripped = raw
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const config = JSON.parse(stripped);
  const kvEntry = (config.kv_namespaces || []).find(
    (ns) => ns.binding === "PREPSPACES_DB"
  );
  if (!kvEntry?.id) {
    throw new Error("Could not find kv_namespaces binding PREPSPACES_DB in wrangler.jsonc");
  }
  return kvEntry.id;
}

async function cfRequest(url, token, expectJson = true) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Cloudflare API ${res.status} on ${url}: ${body.slice(0, 200)}`);
  }
  return expectJson ? res.json() : res.text();
}

async function listKeysByPrefix(baseUrl, token, prefix) {
  const keys = [];
  let cursor = "";
  while (true) {
    const params = new URLSearchParams({ prefix, limit: "1000" });
    if (cursor) params.set("cursor", cursor);
    const data = await cfRequest(`${baseUrl}/keys?${params.toString()}`, token, true);
    if (!data?.success) {
      throw new Error(`Failed listing KV keys for prefix "${prefix}"`);
    }
    for (const item of data.result || []) {
      keys.push(item.name);
    }
    cursor = data.result_info?.cursor || "";
    if (!cursor) break;
  }
  return keys;
}

async function fetchValuesInBatches(baseUrl, token, keys, batchSize = 10) {
  const results = [];
  for (let i = 0; i < keys.length; i += batchSize) {
    const batch = keys.slice(i, i + batchSize);
    const settled = await Promise.all(
      batch.map(async (keyName) => {
        const encodedKey = encodeURIComponent(keyName);
        const text = await cfRequest(`${baseUrl}/values/${encodedKey}`, token, false);
        try {
          return JSON.parse(text);
        } catch {
          return null;
        }
      })
    );
    results.push(...settled.filter(Boolean));
  }
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");

  const envFromFile = loadDotEnv(path.join(BACKEND_DIR, ".env"));
  const devVarsFromFile = loadDotEnv(path.join(BACKEND_DIR, ".dev.vars"));
  const getEnv = (name) => process.env[name] || envFromFile[name] || devVarsFromFile[name] || "";

  const token = getEnv("CLOUDFLARE_API_TOKEN");
  const accountId = getEnv("CLOUDFLARE_ACCOUNT_ID");
  if (!token || !accountId) {
    console.error(
      "Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID (checked process.env and backend/.env)."
    );
    process.exit(1);
  }

  const namespaceId = readKvNamespaceId();
  const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${namespaceId}`;

  const [userKeys, sessionKeys, progressKeys, interviewSessionKeys, interviewHistoryKeys] =
    await Promise.all([
      listKeysByPrefix(baseUrl, token, "user:id:"),
      listKeysByPrefix(baseUrl, token, "session:"),
      listKeysByPrefix(baseUrl, token, "progress:"),
      listKeysByPrefix(baseUrl, token, "interview:session:"),
      listKeysByPrefix(baseUrl, token, "interview:history:"),
    ]);

  const users = await fetchValuesInBatches(baseUrl, token, userKeys, 10);

  const byProvider = {};
  const byDay = {};

  for (const user of users) {
    const provider = String(user.authProvider || "unknown");
    byProvider[provider] = (byProvider[provider] || 0) + 1;

    const createdAt = user.createdAt ? new Date(user.createdAt) : null;
    const dayKey =
      createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toISOString().slice(0, 10)
        : "unknown";

    if (!byDay[dayKey]) {
      byDay[dayKey] = { total: 0 };
    }
    byDay[dayKey].total += 1;
    byDay[dayKey][provider] = (byDay[dayKey][provider] || 0) + 1;
  }

  const sortedDays = Object.fromEntries(
    Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b))
  );

  const guestProgressCount = progressKeys.filter((k) =>
    k.startsWith("progress:guest:")
  ).length;
  const userProgressCount = progressKeys.length - guestProgressCount;

  const summary = {
    generatedAt: new Date().toISOString(),
    storage: {
      system: "Cloudflare Workers KV",
      binding: "PREPSPACES_DB",
      namespaceId,
      userKeyPattern: "user:id:<id> + user:email:<email>",
    },
    users: {
      total: users.length,
      kvUserIdKeys: userKeys.length,
      byProvider,
      signupsByDateUtc: sortedDays,
    },
    activity: {
      activeSessionKeys: sessionKeys.length,
      progressKeys: {
        total: progressKeys.length,
        guest: guestProgressCount,
        authenticated: userProgressCount,
      },
      interviewKeys: {
        sessions: interviewSessionKeys.length,
        histories: interviewHistoryKeys.length,
      },
    },
  };

  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log("=== PrepSpaces Signups & Usage Report (Cloudflare KV: PREPSPACES_DB) ===");
  console.log(`Generated At (UTC): ${summary.generatedAt}`);
  console.log(`Total Users:        ${summary.users.total}`);
  console.log("By Auth Provider:");
  for (const [provider, count] of Object.entries(summary.users.byProvider)) {
    console.log(`  - ${provider}: ${count}`);
  }
  console.log("Signups Per Day (UTC):");
  for (const [day, counts] of Object.entries(summary.users.signupsByDateUtc)) {
    const breakdown = Object.entries(counts)
      .filter(([k]) => k !== "total")
      .map(([k, v]) => `${k}=${v}`)
      .join(", ");
    console.log(`  - ${day}: ${counts.total} (${breakdown})`);
  }
  console.log(
    `Sessions: ${summary.activity.activeSessionKeys} | Progress Keys: ${summary.activity.progressKeys.total} (guest=${summary.activity.progressKeys.guest}, user=${summary.activity.progressKeys.authenticated}) | Interviews: ${summary.activity.interviewKeys.sessions} sessions, ${summary.activity.interviewKeys.histories} histories`
  );
}

main().catch((err) => {
  console.error("[signups_report] Error:", err.message || err);
  process.exit(1);
});
