/**
 * PrepSpaces Phase 3 — Browser-Based Multiple-Monitor Check Service
 *
 * Uses the standard Window Management API (`window.getScreenDetails()`) where supported,
 * with read-only fallback inspection of `window.screen.isExtended` when exposed.
 *
 * Honesty & Fairness Guarantees:
 * - Clearly distinguishes: `multiple_detected`, `single`, `permission_denied`, `unsupported`.
 * - NEVER classifies an unsupported browser as suspicious.
 * - Explicitly acknowledges that browser APIs cannot guarantee detection of every
 *   external display, mirrored screen, KVM switch, or separate device.
 */

export const MONITOR_CHECK_LIMITATIONS_NOTE =
  "Browser-based display checks rely on browser capabilities (such as the Window Management API) and cannot guarantee detection of every external display, mirrored output, or separate device.";

/**
 * Checks whether multiple displays are detected using supported browser APIs.
 */
export async function checkMultipleMonitors({
  win = typeof window !== "undefined" ? window : null,
  nav = typeof navigator !== "undefined" ? navigator : null,
} = {}) {
  const hasGetScreenDetails = Boolean(win && typeof win.getScreenDetails === "function");
  const hasIsExtended = Boolean(win?.screen && typeof win.screen.isExtended === "boolean");

  // 1. Primary: Window Management API (gives exact screen count + change events)
  if (hasGetScreenDetails) {
    let permissionState = "prompt";
    try {
      if (nav?.permissions?.query) {
        const perm = await nav.permissions.query({ name: "window-management" });
        if (perm?.state) permissionState = perm.state;
      }
    } catch {
      // Browser may not recognize permission query name; proceed to API call
    }

    if (permissionState === "denied") {
      return {
        status: "permission_denied",
        eventType: "MONITOR_CHECK_DENIED",
        browserSupported: true,
        permissionState: "denied",
        displayCount: null,
        isExtended: hasIsExtended ? win.screen.isExtended : null,
        detectionSource: "window_management_api",
        message: "Display check permission was denied. This does not penalize your interview.",
        limitationsNote: MONITOR_CHECK_LIMITATIONS_NOTE,
      };
    }

    try {
      const screenDetails = await win.getScreenDetails();
      const screens = Array.isArray(screenDetails?.screens) ? screenDetails.screens : [];
      const displayCount = screens.length || 1;
      const multiple = displayCount > 1;
      return {
        status: multiple ? "multiple_detected" : "single",
        eventType: multiple ? "MULTI_MONITOR_DETECTED" : "MONITOR_CHECK_SINGLE",
        browserSupported: true,
        permissionState: "granted",
        displayCount,
        isExtended: multiple,
        detectionSource: "window_management_api",
        screenDetails,
        message: multiple
          ? `${displayCount} displays detected via browser Window Management API.`
          : "Single display detected.",
        limitationsNote: MONITOR_CHECK_LIMITATIONS_NOTE,
      };
    } catch (err) {
      const errName = err?.name || "Error";
      const isDenied = errName === "NotAllowedError" || errName === "SecurityError";
      if (isDenied) {
        return {
          status: "permission_denied",
          eventType: "MONITOR_CHECK_DENIED",
          browserSupported: true,
          permissionState: "denied",
          displayCount: null,
          isExtended: hasIsExtended ? win.screen.isExtended : null,
          detectionSource: "window_management_api",
          errorName: errName,
          message: "Display check permission was denied. This is not treated as suspicious.",
          limitationsNote: MONITOR_CHECK_LIMITATIONS_NOTE,
        };
      }
      // Unexpected API failure falls through to read-only check below
    }
  }

  // 2. Fallback: read-only `window.screen.isExtended` (no permission prompt, Chromium-only)
  if (hasIsExtended) {
    const extended = Boolean(win.screen.isExtended);
    return {
      status: extended ? "multiple_detected" : "single",
      eventType: extended ? "MULTI_MONITOR_DETECTED" : "MONITOR_CHECK_SINGLE",
      browserSupported: true,
      permissionState: "not_required",
      displayCount: extended ? 2 : 1,
      isExtended: extended,
      detectionSource: "screen_extended_api",
      message: extended
        ? "Extended display environment detected by browser screen metadata."
        : "Browser reports a single primary display.",
      limitationsNote: MONITOR_CHECK_LIMITATIONS_NOTE,
    };
  }

  // 3. Unsupported browser — explicitly neutral, NEVER suspicious
  return {
    status: "unsupported",
    eventType: "MONITOR_CHECK_UNSUPPORTED",
    browserSupported: false,
    permissionState: "unsupported",
    displayCount: null,
    isExtended: null,
    detectionSource: "window_management_api",
    message: "This browser does not support display-count detection. Unsupported browsers are never flagged.",
    limitationsNote: MONITOR_CHECK_LIMITATIONS_NOTE,
  };
}

/**
 * Subscribes to live display connect/disconnect changes when `screenDetails` is available.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeToMonitorChanges(screenDetails, onChange) {
  if (!screenDetails || typeof screenDetails.addEventListener !== "function" || typeof onChange !== "function") {
    return () => {};
  }
  const handler = () => {
    const screens = Array.isArray(screenDetails.screens) ? screenDetails.screens : [];
    const displayCount = screens.length || 1;
    const multiple = displayCount > 1;
    onChange({
      status: multiple ? "multiple_detected" : "single",
      eventType: multiple ? "MULTI_MONITOR_DETECTED" : "MONITOR_CHECK_SINGLE",
      displayCount,
      isExtended: multiple,
      detectionSource: "window_management_api",
    });
  };
  screenDetails.addEventListener("screenschange", handler);
  return () => {
    try {
      screenDetails.removeEventListener("screenschange", handler);
    } catch {}
  };
}
