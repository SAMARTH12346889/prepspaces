import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-02.json";

export default function FrontendSemanticHtmlSections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
