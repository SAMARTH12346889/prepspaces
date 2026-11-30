import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-06.json";

export default function DataAnalyticsAdvancedExcelSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
