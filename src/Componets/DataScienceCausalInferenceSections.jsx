import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-10.json";

export default function DataScienceCausalInferenceSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
