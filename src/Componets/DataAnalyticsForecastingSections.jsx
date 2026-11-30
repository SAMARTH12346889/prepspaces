import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-15.json";

export default function DataAnalyticsForecastingSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
