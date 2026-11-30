import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-13.json";

export default function DataAnalyticsNumpyPandasSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
