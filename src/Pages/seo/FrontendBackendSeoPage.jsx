import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { FRONTEND_BACKEND_SEO } from "../../../backend/src/seo/data/frontendBackend.js";

export default function FrontendBackendSeoPage() {
  return <SeoSlicePageShell authoredMap={FRONTEND_BACKEND_SEO} />;
}
