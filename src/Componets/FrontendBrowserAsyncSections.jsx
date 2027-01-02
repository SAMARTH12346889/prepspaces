import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-06.json";

export default function FrontendBrowserAsyncSections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
