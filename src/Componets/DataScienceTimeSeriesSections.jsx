import React from "react";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import moduleData from "../data/data-science-curriculum/module-14.json";

export default function DataScienceTimeSeriesSections() {
  return <BackendCurriculumRenderer data={moduleData} />;
}
