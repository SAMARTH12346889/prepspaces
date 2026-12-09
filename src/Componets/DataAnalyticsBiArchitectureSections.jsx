import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-16.json";

export default function DataAnalyticsBiArchitectureSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
