import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { CURATED_MODULES_SEO } from "../../../backend/src/seo/data/curatedModules.js";

export default function CuratedModulesSeoPage() {
  return <SeoSlicePageShell authoredMap={CURATED_MODULES_SEO} />;
}
