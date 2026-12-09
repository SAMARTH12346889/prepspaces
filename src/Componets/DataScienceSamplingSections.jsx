import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-07.json";

export default function DataScienceSamplingSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
