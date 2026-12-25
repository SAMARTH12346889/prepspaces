import React, { useState } from "react";
import {
  ShieldCheck,
  Users,
  ClipboardCheck,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const ROLE_MATRIX = [
  {
    role: "Admin",
    viewEdit: "Full view & edit",
    usersApps: "Manage workspace users, delete workspace, publish/manage apps",
    rlsEnforced: "No (bypasses RLS)",
  },
  {
    role: "Member",
    viewEdit: "Full view & edit",
    usersApps: "Add members/lower roles, publish/update apps, share content",
    rlsEnforced: "No (bypasses RLS)",
  },
  {
    role: "Contributor",
    viewEdit: "Create, edit & publish content",
    usersApps: "Cannot manage workspace access; app updates only if delegated",
    rlsEnforced: "No (bypasses RLS)",
  },
  {
    role: "Viewer",
    viewEdit: "Read-only consumption",
    usersApps: "Interact with visuals & slicers; cannot edit or manage access",
    rlsEnforced: "Yes (RLS enforced)",
  },
];

const LAB_CHECKLIST = [
  "Power BI Desktop PBIX project (Retail_Enterprise_Analytics.pbix)",
  "Published development workspace",
  "Published production report or equivalent test deployment",
  "Configured workspace roles (least privilege)",
  "Working RLS implementation (Dynamic USERPRINCIPALNAME())",
  "OLS configuration demonstration or documented design",
  "Configured refresh and refresh-history evidence",
  "Gateway configuration where required",
  "Published Retail Analytics app",
  "Three app audiences (Executive, Finance, Regional Management)",
  "User-access test evidence",
  "Deployment lifecycle documentation",
  "Performance and governance checklist",
];

const SECURITY_SNIPPETS = [
  {
    title: "Dynamic RLS Role Expression (UserRegionAccess)",
    code: `UserRegionAccess[UserEmail] = USERPRINCIPALNAME()`,
  },
  {
    title: "Static RLS Role Expression (West_Manager)",
    code: `DimRegion[Region] = "West"`,
  },
  {
    title: "Column-Level OLS Fragment (TMSL / Tabular Editor)",
    code: `{
  "roles": [
    {
      "name": "Department Users",
      "modelPermission": "read",
      "tablePermissions": [
        {
          "name": "Employee",
          "columnPermissions": [
            { "name": "Salary", "metadataPermission": "none" }
          ]
        }
      ]
    }
  ]
}`,
  },
];

const QUIZ_QUESTIONS = [
  {
    q: "1. What is the primary purpose of Power BI Service?",
    options: [
      "Only writing DAX",
      "Publishing, managing, securing and distributing BI content",
      "Only transforming CSV files",
      "Creating programming languages",
    ],
    answer: 1,
    explanation: "Power BI Service is Microsoft's cloud platform for publishing, managing, refreshing, securing, and distributing BI content.",
  },
  {
    q: "2. Which workspace role has the highest administrative permissions?",
    options: ["Viewer", "Contributor", "Member", "Admin"],
    answer: 3,
    explanation: "Admin has full workspace control, including managing users, workspace settings, and deleting the workspace.",
  },
  {
    q: "3. What is the main purpose of a Power BI app?",
    options: [
      "Developing DAX measures",
      "Distributing packaged reports to intended audiences",
      "Creating database tables",
      "Replacing Power Query",
    ],
    answer: 1,
    explanation: "Power BI Apps package approved reports and dashboards for clean, audience-scoped distribution to business users.",
  },
  {
    q: "4. What does scheduled refresh do?",
    options: [
      "Automatically updates imported model data according to a schedule",
      "Creates new report pages",
      "Changes workspace roles",
      "Deletes old transactions",
    ],
    answer: 0,
    explanation: "Scheduled refresh automatically pulls updated records from connected data sources into Import semantic models.",
  },
  {
    q: "5. When is an on-premises gateway generally required?",
    options: [
      "For every public website",
      "When the service needs to access a private on-premises data source",
      "For every DAX measure",
      "Only for dashboards",
    ],
    answer: 1,
    explanation: "An on-premises data gateway bridges the Power BI cloud service to private on-premises or firewalled data sources.",
  },
  {
    q: "6. What does RLS restrict?",
    options: [
      "Entire workspace deletion",
      "Rows of data accessible to users",
      "Report colors",
      "Number of pages",
    ],
    answer: 1,
    explanation: "Row-Level Security (RLS) filters rows inside a semantic model based on the user's assigned role or identity.",
  },
  {
    q: "7. What does OLS restrict?",
    options: [
      "Only date ranges",
      "Tables and columns in the semantic model",
      "Only report navigation",
      "Workspace names",
    ],
    answer: 1,
    explanation: "Object-Level Security (OLS) restricts access to entire tables or sensitive columns (and their metadata) in the semantic model.",
  },
  {
    q: "8. Why should report consumers usually receive Viewer access when using RLS?",
    options: [
      "Viewer has more editing power",
      "RLS applies to Viewer consumption, not Admin, Member or Contributor workspace roles",
      "Viewer disables refresh",
      "Viewer deletes hidden tables",
    ],
    answer: 1,
    explanation: "Admin, Member, and Contributor roles bypass semantic model RLS. Consumers must have Viewer or app-consumer access.",
  },
  {
    q: "9. What is the correct deployment sequence for a typical enterprise solution?",
    options: [
      "Production -> Development -> Test",
      "Test -> Production -> Development",
      "Development -> Test -> Production",
      "Production only",
    ],
    answer: 2,
    explanation: "Changes are built in Development, validated in Test, and promoted to Production.",
  },
  {
    q: "10. What does certified endorsement indicate?",
    options: [
      "The report was recently opened",
      "The content meets the organization's certification standards",
      "The report has no data sources",
      "Every employee can edit the report",
    ],
    answer: 1,
    explanation: "Certified endorsement means authorized organizational reviewers have validated the asset against governance standards.",
  },
];

export default function DataAnalyticsPowerBiServiceSections() {
  const [activeTab, setActiveTab] = useState("roles");
  const [checkedLab, setCheckedLab] = useState({});
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [answers, setAnswers] = useState({});

  const toggleLab = (idx) => {
    setCheckedLab((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopy = (idx, code) => {
    navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const completedLabCount = Object.values(checkedLab).filter(Boolean).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const tabs = [
    { id: "roles", label: "Workspace Roles & RLS", icon: Users },
    { id: "security", label: "RLS & OLS Snippets", icon: ShieldCheck },
    { id: "lab", label: `Lab Deliverables (${completedLabCount}/13)`, icon: ClipboardCheck },
    { id: "quiz", label: "M24 Assessment (10 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M24 Enterprise Deployment &amp; Security Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Verify workspace role permissions, copy RLS/OLS definitions, track the 13-item deployment lab, and complete the M24 assessment.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5]"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {activeTab === "roles" && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Role</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Content Access</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Administration &amp; Apps</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">RLS Enforced?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {ROLE_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                      <td className="py-2.5 px-3 font-bold text-[#111111]">{row.role}</td>
                      <td className="py-2.5 px-3 text-[#555555]">{row.viewEdit}</td>
                      <td className="py-2.5 px-3 text-[#555555]">{row.usersApps}</td>
                      <td
                        className={`py-2.5 px-3 font-semibold ${
                          row.role === "Viewer" ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {row.rlsEnforced}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-4">
            {SECURITY_SNIPPETS.map((snippet, idx) => (
              <div key={idx} className="rounded-xl border border-[#E5E5E5] overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2 bg-[#FAFAFA] border-b border-[#E5E5E5]">
                  <span className="text-xs sm:text-sm font-semibold text-[#111111]">{snippet.title}</span>
                  <button
                    onClick={() => handleCopy(idx, snippet.code)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
                  >
                    {copiedIdx === idx ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    <span>{copiedIdx === idx ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-3.5 text-xs bg-[#111111] text-neutral-100 overflow-x-auto leading-relaxed">
                  <code>{snippet.code}</code>
                </pre>
              </div>
            ))}
          </div>
        )}

        {activeTab === "lab" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#555555]">
                Track all 13 enterprise deployment deliverables for <code className="px-1.5 py-0.5 bg-[#F4F4F5] rounded text-[#111111]">Retail_Enterprise_Analytics.pbix</code>.
              </p>
              <button
                onClick={() => setCheckedLab({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {LAB_CHECKLIST.map((item, idx) => {
                const checked = !!checkedLab[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => toggleLab(idx)}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      checked
                        ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                        : "bg-white border-[#E5E5E5] hover:bg-[#FAFAFA] text-[#111111]"
                    }`}
                  >
                    <CheckCircle2
                      size={16}
                      className={`mt-0.5 shrink-0 ${checked ? "text-emerald-600" : "text-neutral-300"}`}
                    />
                    <span className="text-xs sm:text-sm leading-snug">
                      {idx + 1}. {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
              <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                Score: {score} / {QUIZ_QUESTIONS.length}
              </span>
              <button
                onClick={() => setAnswers({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset Quiz
              </button>
            </div>
            {QUIZ_QUESTIONS.map((item, qIdx) => {
              const selected = answers[qIdx];
              const isAnswered = selected !== undefined;
              return (
                <div key={qIdx} className="p-4 rounded-xl border border-[#E5E5E5] space-y-2.5">
                  <p className="text-xs sm:text-sm font-semibold text-[#111111]">{item.q}</p>
                  <div className="grid grid-cols-1 gap-2">
                    {item.options.map((opt, oIdx) => {
                      const isThis = selected === oIdx;
                      const isRight = item.answer === oIdx;
                      let btnStyle = "border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#555555]";
                      if (isAnswered) {
                        if (isRight) btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold";
                        else if (isThis) btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                      }
                      return (
                        <button
                          key={oIdx}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs sm:text-sm transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isRight && <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />}
                          {isAnswered && isThis && !isRight && <XCircle size={15} className="text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="text-xs text-[#555555] bg-[#FAFAFA] p-2.5 rounded-lg border border-[#E5E5E5]">
                      {item.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
