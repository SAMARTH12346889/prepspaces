import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-09.json";

export default function DataScienceExperimentalDesignSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
