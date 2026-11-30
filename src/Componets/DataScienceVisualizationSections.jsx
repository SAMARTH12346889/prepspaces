import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-04.json";

export default function DataScienceVisualizationSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
