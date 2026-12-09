import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-12.json";

export default function DataAnalyticsPythonEssentialsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
