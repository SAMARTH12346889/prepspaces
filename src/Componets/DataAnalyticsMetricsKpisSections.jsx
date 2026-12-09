import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-02.json";

export default function DataAnalyticsMetricsKpisSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
