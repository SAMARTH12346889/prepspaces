import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { DB_QA_MOBILE_SEO } from "../../../backend/src/seo/data/databaseTestingMobile.js";

export default function DbQaMobileSeoPage() {
  return <SeoSlicePageShell authoredMap={DB_QA_MOBILE_SEO} />;
}
