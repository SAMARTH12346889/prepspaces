import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-09.json";

export default function DataAnalyticsSqlFundamentalsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
