import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-05.json";

export default function DataScienceProbabilitySections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
