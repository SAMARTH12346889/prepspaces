import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-17.json";

export default function DataAnalyticsDimensionalModelingSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
