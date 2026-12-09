import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-18.json";

export default function DataAnalyticsPowerQuerySections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
