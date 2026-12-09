import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-11.json";

export default function DataScienceRegressionSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
