import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-01.json";

export default function FrontendWebArchitectureSections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
