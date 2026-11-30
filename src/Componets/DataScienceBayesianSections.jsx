import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-15.json";

export default function DataScienceBayesianSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
