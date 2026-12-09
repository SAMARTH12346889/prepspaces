import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { PROGRAMMING_SEO } from "../../../backend/src/seo/data/programmingLanguages.js";

export default function ProgrammingSeoPage() {
  return <SeoSlicePageShell authoredMap={PROGRAMMING_SEO} />;
}
