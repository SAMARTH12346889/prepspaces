import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-19.json";

export default function DataAnalyticsPowerBiFundamentalsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
