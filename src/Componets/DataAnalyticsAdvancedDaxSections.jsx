import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-22.json";

export default function DataAnalyticsAdvancedDaxSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
