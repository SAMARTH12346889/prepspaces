import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Loader2, AlertCircle } from "lucide-react";
import SiteHeader from "../../Componets/SiteHeader";
import SiteFooter from "../../Componets/SiteFooter";
import { Tag } from "../../Componets/ui/DesignSystem";
import { fetchDsaTopicDetail } from "../../services/dsaService";
import { DifficultyBadge, ProblemTypeBadge, ProblemStatusIcon } from "../../Componets/dsa/DsaBadges";

export default function DsaTopicPage() {
  const { slug } = useParams();
  const [topic, setTopic] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [type, setType] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchDsaTopicDetail(slug, { difficulty, type, page: 1, pageSize: 50 })
      .then((res) => {
        if (!active) return;
        setTopic(res?.topic || null);
        setProblems(res?.items || []);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load topic.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, difficulty, type]);

  const pct =
    topic && topic.totalProblems > 0
      ? Math.round((topic.solvedCount / topic.totalProblems) * 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111111]">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1120px] px-4 sm:px-6 py-10 sm:py-12 space-y-8 ps-page-enter">
        <Link
          to="/practice/dsa"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#555555] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft size={14} /> Back to DSA Arena
        </Link>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-[14px] text-[#6B6B6B]">
            <Loader2 size={18} className="mr-2 animate-spin text-[#FF6B2C]" />
            Loading topic...
          </div>
        ) : error || !topic ? (
          <div className="ps-card border-[#FECACA] bg-[#FEF2F2] text-center space-y-2">
            <AlertCircle size={22} className="mx-auto text-[#B91C1C]" />
            <p className="text-[14px] font-semibold text-[#B91C1C]">{error || "Topic not found."}</p>
          </div>
        ) : (
          <>
            {/* Editorial System A Header */}
            <section className="border-b border-[#E5E5E5] pb-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="max-w-[660px] space-y-3">
                  <p className="ps-eyebrow inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
                    <span>DSA Topic Track</span>
                  </p>
                  <h1 className="ps-h1">{topic.name}</h1>
                  <p className="ps-lead">{topic.description}</p>
                </div>

                <div className="shrink-0 space-y-1 sm:text-right">
                  <p className="text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111111]">
                    {topic.solvedCount}
                    <span className="text-[18px] font-medium text-[#6B6B6B]"> / {topic.totalProblems}</span>
                  </p>
                  <p className="text-[12.5px] font-medium text-[#6B6B6B]">Solved ({pct}%)</p>
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#E5E5E5] overflow-hidden">
                <div className="h-full bg-[#FF6B2C] transition-all" style={{ width: `${pct}%` }} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {(topic.subtopics || []).map((sub) => (
                    <Tag key={sub}>{sub}</Tag>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#555555]">
                  <span>Standard: <strong className="text-[#111111]">{topic.standardCount}</strong></span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase size={13} className="text-[#C2410C]" />
                    Real-World: <strong className="text-[#111111]">{topic.realWorldCount}</strong>
                  </span>
                  <span>Interview: <strong className="text-[#111111]">{topic.interviewChallengeCount}</strong></span>
                </div>
              </div>
            </section>

            {/* Filters + Problem List */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="ps-h3">Problems in {topic.name}</h2>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Filter topic problems by difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="ps-input min-h-[38px] text-[13px] py-0 px-2.5 cursor-pointer"
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                  <select
                    aria-label="Filter topic problems by type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="ps-input min-h-[38px] text-[13px] py-0 px-2.5 cursor-pointer"
                  >
                    <option value="all">All Types</option>
                    <option value="standard">Standard DSA</option>
                    <option value="real_world">Real-World</option>
                    <option value="interview_challenge">Interview</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">
                      <th className="py-3 px-4 w-12">Status</th>
                      <th className="py-3 px-4">Problem</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {problems.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 px-4 text-center text-[13.5px] text-[#6B6B6B]">
                          No published problems in this topic yet matching your filters.
                        </td>
                      </tr>
                    ) : (
                      problems.map((p) => (
                        <tr key={p.id} className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#FAFAFA] transition-colors">
                          <td className="py-3.5 px-4">
                            <ProblemStatusIcon status={p.userStatus} />
                          </td>
                          <td className="py-3.5 px-4">
                            <Link
                              to={`/practice/dsa/problems/${p.slug}`}
                              className="group inline-flex flex-col"
                            >
                              <span className="text-[14px] font-semibold text-[#111111] group-hover:text-[#C2410C] transition-colors">
                                {p.problemCode} · {p.title}
                              </span>
                              {p.scenarioCategory && (
                                <span className="text-[12px] text-[#6B6B6B]">{p.scenarioCategory}</span>
                              )}
                            </Link>
                          </td>
                          <td className="py-3.5 px-4"><ProblemTypeBadge type={p.problemType} /></td>
                          <td className="py-3.5 px-4"><DifficultyBadge difficulty={p.difficulty} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
