import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-03.json";

export default function DataAnalyticsDataSourcesSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
