import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { COMPANIES_GLOBAL_SEO } from "../../../backend/src/seo/data/companiesGlobal.js";

export default function CompaniesGlobalSeoPage() {
  return <SeoSlicePageShell authoredMap={COMPANIES_GLOBAL_SEO} />;
}
