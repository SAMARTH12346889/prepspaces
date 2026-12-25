/**
 * PrepSpaces Phase 3 — Configurable Screen-Sharing Service
 *
 * Uses standard browser Screen Capture API (`navigator.mediaDevices.getDisplayMedia`).
 * Design guarantees:
 * - NEVER attempts silent screen capture; always invoked from an explicit candidate action.
 * - Maps employer-configured `allowedSurfaces` to browser hints where supported.
 * - Detects start, stop, permission denial, and incompatible capture selections.
 * - Never uploads or records raw screen video.
 */

export const SUPPORTED_CAPTURE_SURFACES = Object.freeze(["monitor", "window", "browser"]);

export const SURFACE_LABELS = Object.freeze({
  monitor: "Entire Screen",
  window: "Application Window",
  browser: "Browser Tab",
  unknown: "Unknown Surface",
});

export function isScreenShareSupported(nav = typeof navigator !== "undefined" ? navigator : null) {
  return Boolean(nav?.mediaDevices && typeof nav.mediaDevices.getDisplayMedia === "function");
}

/**
 * Builds standard getDisplayMedia constraints respecting employer-allowed surfaces
 * where browser capabilities permit.
 */
export function buildDisplayMediaConstraints(allowedSurfaces = SUPPORTED_CAPTURE_SURFACES) {
  const safe = Array.isArray(allowedSurfaces) && allowedSurfaces.length > 0
    ? allowedSurfaces.filter((s) => SUPPORTED_CAPTURE_SURFACES.includes(s))
    : [...SUPPORTED_CAPTURE_SURFACES];

  const video = {
    cursor: "always",
  };

  if (safe.length === 1) {
    video.displaySurface = safe[0];
  }

  const opts = {
    video,
    audio: false,
    selfBrowserSurface: "exclude",
    surfaceSwitching: "include",
  };

  // Chromium supports monitorTypeSurfaces hint when only monitor is allowed
  if (safe.length === 1 && safe[0] === "monitor") {
    opts.monitorTypeSurfaces = "include";
    opts.preferCurrentTab = false;
  }

  return opts;
}

/**
 * Inspects a live display-capture video track to verify whether the selected
 * capture surface satisfies employer policy.
 * When a browser omits `displaySurface` from getSettings(), returns `compatible: true`
 * with `surfaceVerified: false` so unsupported browsers are never unfairly penalized.
 */
export function inspectCaptureSurface(track, allowedSurfaces = SUPPORTED_CAPTURE_SURFACES) {
  const safeAllowed = Array.isArray(allowedSurfaces) && allowedSurfaces.length > 0
    ? allowedSurfaces.filter((s) => SUPPORTED_CAPTURE_SURFACES.includes(s))
    : [...SUPPORTED_CAPTURE_SURFACES];

  let surface = "unknown";
  let surfaceVerified = false;
  try {
    const settings = typeof track?.getSettings === "function" ? track.getSettings() : null;
    if (settings?.displaySurface && typeof settings.displaySurface === "string") {
      surface = settings.displaySurface;
      surfaceVerified = true;
    }
  } catch {
    surface = "unknown";
  }

  if (!surfaceVerified) {
    return {
      surface,
      surfaceVerified: false,
      compatible: true,
      allowedSurfaces: safeAllowed,
      label: SURFACE_LABELS.unknown,
    };
  }

  const compatible = safeAllowed.includes(surface);
  return {
    surface,
    surfaceVerified: true,
    compatible,
    allowedSurfaces: safeAllowed,
    label: SURFACE_LABELS[surface] || surface,
  };
}

/**
 * Cleanly stops all tracks on an active screen-share stream.
 */
export function stopScreenShareStream(stream) {
  if (!stream) return;
  try {
    const tracks = typeof stream.getTracks === "function" ? stream.getTracks() : [];
    for (const track of tracks) {
      try {
        track.stop();
      } catch {}
    }
  } catch {}
}

/**
 * Starts a user-initiated screen-share session with full lifecycle callbacks.
 * Never throws unhandled rejections; returns structured result object.
 */
export async function requestScreenShare({
  allowedSurfaces = SUPPORTED_CAPTURE_SURFACES,
  requireCompatibleSurface = true,
  nav = typeof navigator !== "undefined" ? navigator : null,
  onStarted = null,
  onStopped = null,
  onIncompatible = null,
  onPermissionDenied = null,
} = {}) {
  if (!isScreenShareSupported(nav)) {
    return {
      ok: false,
      status: "unsupported",
      message: "Screen sharing is not supported in this browser.",
    };
  }

  const constraints = buildDisplayMediaConstraints(allowedSurfaces);
  let stream;
  try {
    stream = await nav.mediaDevices.getDisplayMedia(constraints);
  } catch (err) {
    const errName = err?.name || "Error";
    const isDenied =
      errName === "NotAllowedError" ||
      errName === "PermissionDeniedError" ||
      errName === "AbortError";

    if (isDenied) {
      if (typeof onPermissionDenied === "function") {
        onPermissionDenied({ errorName: errName, reason: "user_denied_or_cancelled" });
      }
      return {
        ok: false,
        status: "permission_denied",
        errorName: errName,
        message: "Screen sharing permission was denied or cancelled.",
      };
    }

    return {
      ok: false,
      status: "error",
      errorName: errName,
      message: err?.message || "Unable to start screen sharing.",
    };
  }

  const videoTrack = typeof stream.getVideoTracks === "function" ? stream.getVideoTracks()[0] : null;
  if (!videoTrack) {
    stopScreenShareStream(stream);
    return {
      ok: false,
      status: "error",
      message: "No screen video track was returned by the browser.",
    };
  }

  const surfaceCheck = inspectCaptureSurface(videoTrack, allowedSurfaces);
  if (!surfaceCheck.compatible) {
    if (typeof onIncompatible === "function") {
      onIncompatible(surfaceCheck);
    }
    if (requireCompatibleSurface) {
      stopScreenShareStream(stream);
      const allowedLabels = surfaceCheck.allowedSurfaces
        .map((s) => SURFACE_LABELS[s] || s)
        .join(" or ");
      return {
        ok: false,
        status: "incompatible_surface",
        surface: surfaceCheck.surface,
        allowedSurfaces: surfaceCheck.allowedSurfaces,
        message: `Selected "${surfaceCheck.label}" is not allowed by this interview policy. Please share: ${allowedLabels}.`,
      };
    }
  }

  const startedAt = Date.now();
  let stopped = false;

  const handleTrackEnded = () => {
    if (stopped) return;
    stopped = true;
    const durationMs = Math.max(0, Date.now() - startedAt);
    if (typeof onStopped === "function") {
      onStopped({
        surface: surfaceCheck.surface,
        durationMs,
        reason: "track_ended",
      });
    }
  };

  if (typeof videoTrack.addEventListener === "function") {
    videoTrack.addEventListener("ended", handleTrackEnded, { once: true });
  } else {
    videoTrack.onended = handleTrackEnded;
  }

  if (typeof onStarted === "function") {
    onStarted({
      surface: surfaceCheck.surface,
      surfaceVerified: surfaceCheck.surfaceVerified,
      compatible: surfaceCheck.compatible,
      allowedSurfaces: surfaceCheck.allowedSurfaces,
      startedAt,
    });
  }

  return {
    ok: true,
    status: surfaceCheck.compatible ? "active" : "active_incompatible",
    stream,
    track: videoTrack,
    surface: surfaceCheck.surface,
    surfaceVerified: surfaceCheck.surfaceVerified,
    compatible: surfaceCheck.compatible,
    startedAt,
    stop: ({ silent = false } = {}) => {
      if (stopped) return;
      stopped = true;
      if (typeof videoTrack.removeEventListener === "function") {
        videoTrack.removeEventListener("ended", handleTrackEnded);
      }
      stopScreenShareStream(stream);
      if (!silent && typeof onStopped === "function") {
        onStopped({
          surface: surfaceCheck.surface,
          durationMs: Math.max(0, Date.now() - startedAt),
          reason: "programmatic_stop",
        });
      }
    },
  };
}
