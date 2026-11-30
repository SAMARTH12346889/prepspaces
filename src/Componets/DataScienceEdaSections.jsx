import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-03.json";

export default function DataScienceEdaSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
