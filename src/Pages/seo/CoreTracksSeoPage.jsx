import React from "react";
import SeoSlicePageShell from "./SeoSlicePageShell";
import { CORE_TRACKS_SEO } from "../../../backend/src/seo/data/coreTracks.js";

export default function CoreTracksSeoPage() {
  return <SeoSlicePageShell authoredMap={CORE_TRACKS_SEO} />;
}
