import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-12.json";

export default function DataScienceNonparametricSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
