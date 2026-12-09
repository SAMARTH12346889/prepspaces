import React from "react";
import { Link } from "react-router-dom";
import {
  Compass,
  BookOpen,
  Target,
  Play,
  ArrowRight,
  Layers,
  CheckSquare,
} from "lucide-react";
import { SectionHeader } from "./ReportSharedUI";

export default function SectionPersonalPlan({ improvementPlan = {} }) {
  const priorityTopics = Array.isArray(improvementPlan.priority_topics)
    ? improvementPlan.priority_topics
    : [];
  const recommendedModules = Array.isArray(improvementPlan.recommended_modules)
    ? improvementPlan.recommended_modules
    : [];
  const targetedExercises = Array.isArray(improvementPlan.targeted_exercises)
    ? improvementPlan.targeted_exercises
    : [];
  const nextPractice = Array.isArray(improvementPlan.next_interview_practice)
    ? improvementPlan.next_interview_practice
    : [];

  return (
    <section
      id="section-05-plan"
      aria-labelledby="heading-section-05"
      className="bg-white rounded-2xl border border-[#e7e3da] shadow-sm p-5 sm:p-7 space-y-7"
    >
      <div id="heading-section-05">
        <SectionHeader
          sectionNumber="05"
          title="PERSONAL IMPROVEMENT PLAN"
          subtitle="Know what to do next"
          rightSlot={
            improvementPlan.course_route && (
              <Link
                to={improvementPlan.course_route}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-[#faf8f4] border border-[#e7e3da] hover:border-[#f97316] text-xs font-semibold text-zinc-800 hover:text-[#ea580c] transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-[#f97316]" aria-hidden="true" />
                <span>View Full Course: {improvementPlan.course_title}</span>
              </Link>
            )
          }
        />
      </div>

      {/* 1. Logical Priority Topics to Improve */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
          <Target className="w-4 h-4 text-[#f97316]" aria-hidden="true" />
          <span>1. Priority Topics & Logical Order</span>
        </h3>

        {priorityTopics.length === 0 ? (
          <p className="text-sm text-zinc-600 rounded-xl bg-[#faf8f4] border border-[#e7e3da] p-4">
            Great work — review the recommended curriculum modules below to consolidate advanced mastery and edge cases.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {priorityTopics.map((topic, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#faf8f4] border border-[#e7e3da] p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ea580c]">
                      Step {topic.order || idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {Array.isArray(topic.questionRefs) &&
                        topic.questionRefs.map((qRef) => (
                          <span
                            key={qRef}
                            className="px-2 py-0.5 rounded-md bg-white border border-[#e7e3da] text-[11px] font-semibold text-zinc-700"
                          >
                            {qRef}
                          </span>
                        ))}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          topic.severity === "high"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {topic.severity === "high" ? "High Priority" : "Medium Priority"}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900">{topic.topic}</h4>
                  <p className="text-xs text-zinc-600 leading-relaxed">{topic.reason}</p>
                </div>

                {topic.moduleRoute && (
                  <Link
                    to={topic.moduleRoute}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ea580c] hover:text-zinc-900 transition-colors pt-1"
                  >
                    <span>Study in {topic.moduleName}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Verified PrepSpaces Courses, Modules & Lessons */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#f97316]" aria-hidden="true" />
          <span>2. Recommended PrepSpaces Modules & Lessons</span>
        </h3>

        {recommendedModules.length === 0 ? (
          <p className="text-sm text-zinc-600">
            Explore the verified catalog on the <Link to="/learning" className="text-[#ea580c] font-semibold underline">Learning Hub</Link>.
          </p>
        ) : (
          <div className="space-y-3.5">
            {recommendedModules.map((mod, idx) => (
              <div
                key={`${mod.courseId}-${mod.moduleId}-${idx}`}
                className="rounded-2xl bg-[#faf8f4] border border-[#e7e3da] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold">
                      Step {mod.step || idx + 1}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        mod.priorityLevel === "High Priority"
                          ? "bg-orange-50 text-[#ea580c] border-orange-200"
                          : "bg-white text-zinc-700 border-[#e7e3da]"
                      }`}
                    >
                      {mod.priorityLevel || "Recommended"}
                    </span>
                    <span className="text-xs font-medium text-zinc-500">{mod.courseTitle}</span>
                  </div>

                  <h4 className="text-base font-bold text-zinc-900">{mod.moduleName}</h4>
                  <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{mod.rationale}</p>

                  {Array.isArray(mod.lessons) && mod.lessons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-zinc-500 mr-1">Lessons:</span>
                      {mod.lessons.map((lesson, lIdx) => (
                        <span
                          key={lIdx}
                          className="px-2 py-0.5 rounded-md bg-white border border-[#e7e3da] text-[11px] text-zinc-700"
                        >
                          {lesson}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  {mod.moduleRoute && (
                    <Link
                      to={mod.moduleRoute}
                      className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-white border border-[#e7e3da] hover:border-zinc-900 text-xs font-bold text-zinc-900 transition-colors"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {mod.practiceInterviewRoute && (
                    <Link
                      to={mod.practiceInterviewRoute}
                      className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-bold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Drill Module</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Targeted Practice Exercises & 4. Suggested Next Interview Practice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-[#f97316]" aria-hidden="true" />
            <span>3. Targeted Practice Exercises</span>
          </h3>
          <div className="space-y-3">
            {targetedExercises.map((ex, idx) => (
              <div
                key={ex.id || idx}
                className="rounded-xl bg-white border border-[#e7e3da] p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-zinc-900">{ex.title}</h4>
                  {ex.moduleRoute && (
                    <Link
                      to={ex.moduleRoute}
                      className="text-xs font-semibold text-[#ea580c] hover:underline shrink-0"
                    >
                      Go to Module →
                    </Link>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{ex.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#f97316]" aria-hidden="true" />
            <span>4. Suggested Next Interview Practice</span>
          </h3>
          <div className="space-y-3">
            {nextPractice.map((item, idx) => (
              <Link
                key={idx}
                to={item.route || "/interview"}
                className="block rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white p-4 sm:p-5 transition-colors group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                      Next Recommended Session
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white">{item.title}</h4>
                    <p className="text-xs text-zinc-300 leading-relaxed">{item.description}</p>
                  </div>
                  <span className="w-9 h-9 rounded-xl bg-[#f97316] group-hover:bg-[#ea580c] flex items-center justify-center shrink-0 mt-1 transition-colors">
                    <Play className="w-4 h-4 fill-current text-white" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
