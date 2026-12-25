import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileText,
  Sparkles,
  CheckCircle2,
  Compass,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendCurriculumRenderer from "./BackendCurriculumRenderer";
import DataAnalyticsTableauBiSections from "./DataAnalyticsTableauBiSections";
import module25Data from "../data/data-analytics-curriculum/module-25.json";

export default function DataAnalyticsTableauBi() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111111]">
      <ModuleNav
        courseId="data-analytics"
        currentModuleId="tableau-modern-bi-ecosystem"
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate("/learning")}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#555555] hover:text-[#111111] cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to Learning Hub</span>
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <Compass size={14} />
            <span>Module 25 · Tableau &amp; Modern BI</span>
          </div>
        </div>

        {/* Hero Header */}
        <header className="bg-white rounded-2xl border border-[#E5E5E5] p-5 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {module25Data.badges?.map((badge, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5]"
              >
                {badge}
              </span>
            ))}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
            {module25Data.moduleNumber} — {module25Data.title}
          </h1>
          <p className="text-sm sm:text-base text-[#555555] mt-2 leading-relaxed">
            {module25Data.subtitle}
          </p>

          {/* Mode Toggle */}
          <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-[#E5E5E5]">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum</span>
            </button>
            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <Sparkles size={16} />
              <span>BI Workbench &amp; 8-Q Quiz</span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        {activeTab === "curriculum" ? (
          <div className="space-y-6">
            <BackendCurriculumRenderer data={module25Data} />
            <DataAnalyticsTableauBiSections />
          </div>
        ) : (
          <DataAnalyticsTableauBiSections />
        )}

        {/* Capstone Completion Banner */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <CheckCircle2 className="text-emerald-700 shrink-0 mt-0.5" size={20} />
          <div className="text-xs sm:text-sm text-emerald-950">
            <p className="font-bold">Module 25 Dual-Platform Lab</p>
            <p className="mt-0.5 text-emerald-900">
              Build the 7-worksheet Sample Superstore Executive Dashboard in Tableau (<code className="px-1.5 py-0.5 bg-white/80 rounded border border-emerald-200">.twbx</code>), reproduce it in Power BI (<code className="px-1.5 py-0.5 bg-white/80 rounded border border-emerald-200">.pbix</code>), and document your platform comparison.
            </p>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5E5E5]">
          <button
            onClick={() => navigate("/learning/data-analytics/power-bi-service-deployment-security-administration")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M24 — Power BI Service, Deployment, Security &amp; Administration</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-analytics/industry-specific-business-functional-analytics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M26 — Industry-Specific Business &amp; Functional Analytics</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
