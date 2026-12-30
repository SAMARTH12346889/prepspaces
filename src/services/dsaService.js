/**
 * PrepSpaces DSA Arena — Frontend API Service.
 * Uses PrepSpaces auth cookies (`credentials: "include"`) and `buildAuthHeaders()`.
 */
import { API_BASE_URL } from "../config/auth";
import { buildAuthHeaders } from "./authService";

const BASE = `${API_BASE_URL}/api/dsa`;

async function request(path, { method = "GET", body = null, headers = {}, signal } = {}) {
  const opts = {
    method,
    credentials: "include",
    headers: buildAuthHeaders(undefined, {
      ...(body !== null ? { "Content-Type": "application/json" } : {}),
      ...headers,
    }),
    signal,
  };
  if (body !== null) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code || null;
    err.data = data;
    throw err;
  }
  return data;
}

export function fetchDsaTopics() {
  return request("/topics");
}

export function fetchDsaTopicDetail(slug, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/topics/${encodeURIComponent(slug)}${suffix}`);
}

export function fetchDsaProblems(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/problems${suffix}`);
}

export function fetchDsaProblem(slug) {
  return request(`/problems/${encodeURIComponent(slug)}`);
}

export function fetchDsaProgress() {
  return request("/progress");
}

export function fetchDsaTopicProgress() {
  return request("/progress/topics");
}

export function fetchDsaDrafts(problemId) {
  return request(`/code-drafts/${encodeURIComponent(problemId)}`);
}

export function saveDsaDraft({ problemId, language, code }) {
  return request("/code-drafts", {
    method: "POST",
    body: { problemId, language, code },
  });
}

export function toggleDsaBookmark(problemId, shouldBookmark) {
  if (shouldBookmark) {
    return request("/bookmarks", { method: "POST", body: { problemId } });
  }
  return request(`/bookmarks/${encodeURIComponent(problemId)}`, { method: "DELETE" });
}

export function submitDsaCode({ problemId, language, sourceCode, mode = "submit", customStdin = "", idempotencyKey = null }) {
  const headers = idempotencyKey ? { "x-idempotency-key": idempotencyKey } : {};
  return request("/submissions", {
    method: "POST",
    body: { problemId, language, sourceCode, mode, customStdin },
    headers,
  });
}

export function fetchDsaSubmission(submissionId) {
  return request(`/submissions/${encodeURIComponent(submissionId)}`);
}

export function fetchProblemSubmissions(problemId) {
  return request(`/problems/${encodeURIComponent(problemId)}/submissions`);
}

export function requestProblemHint({ problemId, level = 1, language = null, code = "", question = "" }) {
  return request(`/problems/${encodeURIComponent(problemId)}/hints`, {
    method: "POST",
    body: { level, language, code, question },
  });
}

export async function pollSubmissionUntilDone(submissionId, { maxAttempts = 20, intervalMs = 900, onUpdate } = {}) {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fetchDsaSubmission(submissionId);
    const sub = res?.submission;
    if (onUpdate && sub) onUpdate(sub);
    if (sub && sub.status !== "queued" && sub.status !== "processing") {
      return sub;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  const finalRes = await fetchDsaSubmission(submissionId);
  return finalRes?.submission || null;
}

// LocalStorage fallback draft helpers (for guests or temporary resilience)
const LOCAL_DRAFT_PREFIX = "ps_dsa_draft_v1:";

export function readLocalDraft(problemSlug, language) {
  try {
    return localStorage.getItem(`${LOCAL_DRAFT_PREFIX}${problemSlug}:${language}`);
  } catch {
    return null;
  }
}

export function writeLocalDraft(problemSlug, language, code) {
  try {
    localStorage.setItem(`${LOCAL_DRAFT_PREFIX}${problemSlug}:${language}`, code);
  } catch {}
}

export function removeLocalDraft(problemSlug, language) {
  try {
    localStorage.removeItem(`${LOCAL_DRAFT_PREFIX}${problemSlug}:${language}`);
  } catch {}
}
