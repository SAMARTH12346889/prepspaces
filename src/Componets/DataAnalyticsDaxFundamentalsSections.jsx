import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-21.json";

export default function DataAnalyticsDaxFundamentalsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
