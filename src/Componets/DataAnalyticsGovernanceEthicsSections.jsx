import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-analytics-curriculum/module-04.json";

export default function DataAnalyticsGovernanceEthicsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
