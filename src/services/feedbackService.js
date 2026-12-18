import { API_BASE_URL } from "../config/auth";
import { getStoredToken, buildAuthHeaders } from "./authService";
import { getOrCreateGuestDeviceId } from "./interviewGuestService";

export const FEEDBACK_CATEGORIES = [
  "General feedback",
  "AI Interview experience",
  "Courses and learning",
  "Website experience",
  "Bug report",
  "Feature request",
];

export const FEEDBACK_MIN_MESSAGE_LENGTH = 5;
export const FEEDBACK_MAX_MESSAGE_LENGTH = 2000;
export const FEEDBACK_MAX_ONE_THING_LENGTH = 500;
export const FEEDBACK_MAX_EMAIL_LENGTH = 254;

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export function validateFeedbackForm({ category, rating, message, oneThingToChange, email }) {
  const errors = {};

  if (!category || !FEEDBACK_CATEGORIES.includes(category)) {
    errors.category = "Please select a feedback category.";
  }

  if (rating !== null && rating !== undefined && rating !== "") {
    const num = Number(rating);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      errors.rating = "Rating must be between 1 and 5.";
    }
  }

  const trimmedMessage = typeof message === "string" ? message.trim() : "";
  if (!trimmedMessage) {
    errors.message = "Please share your feedback message.";
  } else if (trimmedMessage.length < FEEDBACK_MIN_MESSAGE_LENGTH) {
    errors.message = `Please write at least ${FEEDBACK_MIN_MESSAGE_LENGTH} characters.`;
  } else if (trimmedMessage.length > FEEDBACK_MAX_MESSAGE_LENGTH) {
    errors.message = `Message must be ${FEEDBACK_MAX_MESSAGE_LENGTH} characters or fewer.`;
  }

  const trimmedOneThing = typeof oneThingToChange === "string" ? oneThingToChange.trim() : "";
  if (trimmedOneThing.length > FEEDBACK_MAX_ONE_THING_LENGTH) {
    errors.oneThingToChange = `Please keep this under ${FEEDBACK_MAX_ONE_THING_LENGTH} characters.`;
  }

  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  if (trimmedEmail) {
    if (trimmedEmail.length > FEEDBACK_MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address or leave it blank.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export async function submitFeedbackToApi(payload) {
  const token = getStoredToken();
  const deviceId = getOrCreateGuestDeviceId();

  const headers = buildAuthHeaders(token, {
    "Content-Type": "application/json",
    Accept: "application/json",
    "x-device-id": deviceId,
  });

  let res;
  try {
    res = await fetch(`${API_BASE_URL}/api/feedback`, {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify({
        category: payload.category,
        rating: payload.rating ?? null,
        message: payload.message,
        oneThingToChange: payload.oneThingToChange || null,
        email: payload.email || null,
        sourcePage: payload.sourcePage || "/",
        entryPoint: payload.entryPoint || "unknown",
        website: payload.website || "",
      }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: "network_error",
      message:
        "Unable to reach PrepSpaces right now. Please check your connection and try again — your message has been kept.",
    };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success || !data?.submissionId) {
    return {
      ok: false,
      status: res.status,
      error: data?.error || "submission_failed",
      message:
        data?.message ||
        (res.status === 429
          ? "Too many submissions right now. Please wait a moment and try again."
          : "Could not save your feedback. Please try again."),
    };
  }

  return {
    ok: true,
    status: res.status,
    data,
  };
}
