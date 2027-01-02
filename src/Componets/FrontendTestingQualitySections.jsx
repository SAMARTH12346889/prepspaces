import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-12.json";

export default function FrontendTestingQualitySections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
