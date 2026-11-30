import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-10.json";

export default function DataAnalyticsSqlJoinsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
