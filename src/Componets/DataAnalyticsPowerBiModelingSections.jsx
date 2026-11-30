import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-20.json";

export default function DataAnalyticsPowerBiModelingSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
