import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-14.json";

export default function DataAnalyticsEdaVisualizationSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
