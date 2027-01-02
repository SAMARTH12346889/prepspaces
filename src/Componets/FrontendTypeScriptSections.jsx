import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-07.json";

export default function FrontendTypeScriptSections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
