import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { COMPANIES_INDIAN_SEO } from "../../../backend/src/seo/data/companiesIndian.js";

export default function CompaniesIndianSeoPage() {
  return <SeoSlicePageShell authoredMap={COMPANIES_INDIAN_SEO} />;
}
