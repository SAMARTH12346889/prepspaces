import React from "react";
import FrontendLessonBrowser from "./FrontendLessonBrowser";
import moduleData from "../data/frontend-curriculum/module-08.json";

export default function FrontendReactFundamentalsSections({ supplement }) {
  return <FrontendLessonBrowser data={moduleData} supplement={supplement} />;
}
