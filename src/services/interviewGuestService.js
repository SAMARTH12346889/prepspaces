import { API_BASE_URL } from "../config/auth";
import { getStoredToken } from "./authService";

const DEVICE_ID_KEY = "prepspaces_device_id";
const PENDING_GUEST_INTERVIEW_KEY = "prepspaces_guest_interview_pending";
const USER_REPORTS_CACHE_KEY = "prepspaces_user_interview_reports_v1";

export function getOrCreateGuestDeviceId() {
  if (typeof window === "undefined") return "dev_default";
  try {
    let devId = window.localStorage.getItem(DEVICE_ID_KEY);
    if (!devId || !/^dev_[a-z0-9_-]{8,64}$/i.test(devId)) {
      const rand =
        typeof crypto?.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      devId = `dev_${rand}`;
      window.localStorage.setItem(DEVICE_ID_KEY, devId);
    }
    return devId;
  } catch {
    return "dev_fallback";
  }
}

export function savePendingGuestInterview(payload) {
  if (typeof window === "undefined" || !payload) return;
  try {
    window.localStorage.setItem(
      PENDING_GUEST_INTERVIEW_KEY,
      JSON.stringify({ ...payload, savedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingGuestInterview() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_GUEST_INTERVIEW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingGuestInterview() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_GUEST_INTERVIEW_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function mergePendingGuestInterview(token = getStoredToken()) {
  if (!token) return null;
  const pending = getPendingGuestInterview();
  if (!pending?.sessionId) return null;

  if (String(pending.sessionId).startsWith("local_")) {
    return pending;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/interviews/merge-guest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "x-guest-session-id": pending.guestId || "",
      },
      body: JSON.stringify({
        sessionId: pending.sessionId,
        guestId: pending.guestId,
        clientAnswers: pending.answers || [],
        targetMaxQuestions: pending.targetMaxQuestions || 3,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.session) {
        const updated = {
          ...pending,
          session: data.session,
          nextQuestion: data.nextQuestion || null,
          merged: true,
        };
        savePendingGuestInterview(updated);
        return updated;
      }
    }
  } catch (err) {
    console.warn("[interviewGuestService] Failed to merge guest interview:", err);
  }
  return pending;
}

export function getCachedUserInterviewReports() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USER_REPORTS_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchUserInterviewReports(token = getStoredToken()) {
  if (!token) return getCachedUserInterviewReports();
  try {
    const res = await fetch(`${API_BASE_URL}/api/interviews/my/reports`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.reports)) {
        try {
          window.localStorage.setItem(USER_REPORTS_CACHE_KEY, JSON.stringify(data.reports));
        } catch {}
        return data.reports;
      }
    }
  } catch (err) {
    console.warn("[interviewGuestService] Failed to fetch reports:", err);
  }
  return getCachedUserInterviewReports();
}
