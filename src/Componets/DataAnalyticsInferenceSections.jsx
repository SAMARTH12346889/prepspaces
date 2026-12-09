import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-08.json";

export default function DataAnalyticsInferenceSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
