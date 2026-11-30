import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-13.json";

export default function DataScienceMultivariateSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
