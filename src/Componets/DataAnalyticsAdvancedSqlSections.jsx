import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-11.json";

export default function DataAnalyticsAdvancedSqlSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
