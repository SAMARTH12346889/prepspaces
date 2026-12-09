import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-16.json";

export default function DataScienceMonteCarloSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
