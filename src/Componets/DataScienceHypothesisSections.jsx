import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-08.json";

export default function DataScienceHypothesisSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
