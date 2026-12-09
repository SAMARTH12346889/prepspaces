import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-02.json";

export default function DataScienceDataQualitySections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
