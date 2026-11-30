import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-07.json";

export default function DataAnalyticsStatisticsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
