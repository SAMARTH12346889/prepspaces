import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-06.json";

export default function DataScienceDistributionsSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
