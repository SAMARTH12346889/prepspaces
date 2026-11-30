import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-05.json";

export default function DataAnalyticsExcelSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
