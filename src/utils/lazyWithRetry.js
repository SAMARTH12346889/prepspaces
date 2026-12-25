import React from "react";

/**
 * Wraps React.lazy with a single automatic retry for transient dynamic-import
 * failures (e.g. brief network hiccups). Never loops infinitely; persistent
 * chunk-hash mismatches bubble cleanly to AppErrorBoundary.
 */
export function lazyWithRetry(importer) {
  return React.lazy(async () => {
    try {
      return await importer();
    } catch (firstErr) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return await importer().catch(() => {
        throw firstErr;
      });
    }
  });
}

export default lazyWithRetry;
