import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-01.json";

export default function DataAnalyticsIntroSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
