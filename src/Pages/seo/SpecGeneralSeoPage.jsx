import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { SPECIALIZATIONS_GENERAL_SEO } from "../../../backend/src/seo/data/specializationsGeneral.js";

export default function SpecGeneralSeoPage() {
  return <SeoSlicePageShell authoredMap={SPECIALIZATIONS_GENERAL_SEO} />;
}
