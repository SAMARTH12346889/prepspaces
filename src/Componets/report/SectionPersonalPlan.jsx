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
      className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-7"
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
                className="ps-btn ps-btn-secondary ps-btn-sm"
              >
                <Layers className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                <span>View Course: {improvementPlan.course_title}</span>
              </Link>
            )
          }
        />
      </div>

      {/* 1. Logical Priority Topics to Improve */}
      <div className="space-y-3">
        <h3 className="text-[14px] font-bold text-[#111111] flex items-center gap-2">
          <Target className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
          <span>1. Priority Topics &amp; Logical Order</span>
        </h3>

        {priorityTopics.length === 0 ? (
          <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 text-[13px] text-[#555555] leading-relaxed">
            No urgent weak topics were flagged in this session. Review the recommended modules below to deepen edge-case mastery.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {priorityTopics.map((topic, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center text-[12px] font-semibold text-[#C2410C]">
                      Step {topic.order || idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {Array.isArray(topic.questionRefs) &&
                        topic.questionRefs.map((qRef) => (
                          <span
                            key={qRef}
                            className="px-2 py-0.5 rounded-md bg-white border border-[#E5E5E5] text-[11px] font-semibold text-[#555555] tabular-nums"
                          >
                            {qRef}
                          </span>
                        ))}
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          topic.severity === "high"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]"
                        }`}
                      >
                        {topic.severity === "high" ? "High priority" : "Medium priority"}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-[14px] font-bold text-[#111111] leading-snug">{topic.topic}</h4>
                  <p className="text-[13px] text-[#555555] leading-relaxed">{topic.reason}</p>
                </div>

                {topic.moduleRoute && (
                  <Link
                    to={topic.moduleRoute}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C2410C] hover:text-[#111111] transition-colors pt-1"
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
        <h3 className="text-[14px] font-bold text-[#111111] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
          <span>2. Recommended PrepSpaces Modules &amp; Lessons</span>
        </h3>

        {recommendedModules.length === 0 ? (
          <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-[13px] text-[#555555]">
              No specific module recommendations were attached to this report. Explore all tracks on the Learning Hub.
            </p>
            <Link to="/learning" className="ps-btn ps-btn-secondary ps-btn-sm shrink-0">
              <span>Open Learning Hub</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recommendedModules.map((mod, idx) => (
              <div
                key={`${mod.courseId}-${mod.moduleId}-${idx}`}
                className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#111111] text-white text-[11px] font-semibold tabular-nums">
                      Step {mod.step || idx + 1}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                        mod.priorityLevel === "High Priority"
                          ? "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]"
                          : "bg-white text-[#555555] border-[#E5E5E5]"
                      }`}
                    >
                      {mod.priorityLevel || "Recommended"}
                    </span>
                    {mod.courseTitle && (
                      <span className="text-[12px] font-medium text-[#6B6B6B]">{mod.courseTitle}</span>
                    )}
                  </div>

                  <h4 className="text-[15px] font-bold text-[#111111]">{mod.moduleName}</h4>
                  <p className="text-[13px] text-[#555555] leading-relaxed">{mod.rationale}</p>

                  {Array.isArray(mod.lessons) && mod.lessons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[12px] font-medium text-[#6B6B6B] mr-1">Lessons:</span>
                      {mod.lessons.map((lesson, lIdx) => (
                        <span
                          key={lIdx}
                          className="px-2 py-0.5 rounded-md bg-white border border-[#E5E5E5] text-[12px] text-[#111111]"
                        >
                          {lesson}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  {mod.moduleRoute && (
                    <Link to={mod.moduleRoute} className="ps-btn ps-btn-secondary ps-btn-sm">
                      <span>Open Module</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {mod.practiceInterviewRoute && (
                    <Link to={mod.practiceInterviewRoute} className="ps-btn ps-btn-primary ps-btn-sm">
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h3 className="text-[14px] font-bold text-[#111111] flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
            <span>3. Targeted Practice Exercises</span>
          </h3>

          {targetedExercises.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-5 flex flex-col justify-center gap-2">
              <p className="text-[14px] font-semibold text-[#111111]">
                No targeted exercises generated for this report
              </p>
              <p className="text-[13px] text-[#555555] leading-relaxed">
                This session did not return custom drill exercises. You can still practice weak questions inside Section 04 (Answer Improvement Studio) or revisit the modules above.
              </p>
              <div className="pt-1">
                <a
                  href="#section-04-studio"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C2410C] hover:text-[#111111] transition-colors"
                >
                  <span>Open Answer Improvement Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {targetedExercises.map((ex, idx) => (
                <div
                  key={ex.id || idx}
                  className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-[14px] font-bold text-[#111111] leading-snug">{ex.title}</h4>
                    {ex.moduleRoute && (
                      <Link
                        to={ex.moduleRoute}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C2410C] hover:text-[#111111] transition-colors shrink-0 whitespace-nowrap"
                      >
                        <span>Open module</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                  <p className="text-[13px] text-[#555555] leading-relaxed">{ex.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          <h3 className="text-[14px] font-bold text-[#111111] flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
            <span>4. Suggested Next Interview Practice</span>
          </h3>

          {nextPractice.length === 0 ? (
            <div className="flex-1 rounded-xl border border-[#E5E5E5] bg-[#111111] text-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF6B2C]">
                  Next Practice Session
                </span>
                <h4 className="text-[16px] font-bold text-white leading-snug">
                  Start another mock interview
                </h4>
                <p className="text-[13px] text-neutral-300 leading-relaxed">
                  No specific follow-up drill was attached to this report. Choose a track to run a fresh practice sprint.
                </p>
              </div>
              <Link
                to="/interview"
                className="inline-flex min-h-[38px] self-start items-center gap-2 rounded-lg bg-white hover:bg-neutral-100 px-4 py-2 text-[13px] font-semibold text-[#111111] transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Configure interview</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {nextPractice.map((item, idx) => (
                <Link
                  key={idx}
                  to={item.route || "/interview"}
                  className="block rounded-xl border border-[#111111] bg-[#111111] hover:bg-[#1C1C1C] text-white p-5 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF6B2C]">
                        Next Recommended Session
                      </span>
                      <h4 className="text-[15px] font-bold text-white leading-snug">{item.title}</h4>
                      <p className="text-[13px] text-neutral-300 leading-relaxed">{item.description}</p>
                    </div>
                    <span className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 group-hover:bg-[#FF6B2C] group-hover:border-[#FF6B2C] flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                      <Play className="w-3.5 h-3.5 fill-current text-white" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
