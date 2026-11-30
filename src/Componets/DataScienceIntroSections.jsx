import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-01.json";

export default function DataScienceIntroSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
