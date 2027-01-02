import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Layers,
  Terminal,
  Shield,
  Activity,
  Play,
  RotateCcw,
  Sliders,
  Copy,
  Check,
  Server,
  Network,
  HelpCircle,
  Award,
  AlertTriangle,
  Sparkles,
  Lock,
  Workflow,
  Zap,
  Boxes,
  Compass,
  FileCode,
  ShieldCheck,
  RefreshCw,
  Cpu,
  Monitor,
  HardDrive,
  Clock,
  Gauge,
  SlidersHorizontal,
  ExternalLink,
  Eye,
  FileText,
  UserCheck,
  AlertOctagon,
  Key,
  Database,
  Search,
  Filter,
  CheckSquare,
  XCircle,
  Download,
  Info,
  ListChecks,
  FileCheck,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { CybersecurityPhase8Supplement } from "./CybersecurityPhase8Widgets";

const PHASE8_CYBER_MOD_01_DATA = {
  "module": 1,
  "kicker": "Phase 8 Supplement · Module 01",
  "title": "Security properties and layered controls",
  "liveDemo": {
    "href": "/cybersecurity-content/demos/01-intro.html",
    "label": "Live Workbench: 01-intro.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "**Existing lesson:** Cybersecurity & Ethical Hacking Course · **Placement:** Lesson 5.1 & 5.2: Mapping Trust Boundaries"
    },
    {
      "type": "figure",
      "src": "/cybersecurity-content/assets/cyber01-architecture.svg",
      "alt": "Security properties and layered controls: original instructional architecture diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching diagram; synthetic architecture and data, not vendor artwork or measured production evidence."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open the Security properties and layered controls workbench](/cybersecurity-content/demos/01-intro.html). These exercises use only synthetic records, in-memory policy decisions and isolated local files. No real targets, active scans or external requests."
    },
    {
      "type": "p",
      "text": "**Download:** [Cybersecurity engineering lab source and worksheets](/cybersecurity-content/fixtures/cybersecurity-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Concept and engineering context"
    },
    {
      "type": "p",
      "text": "Think of the fictional Notes service as three assets: private notes, account identities, and the ability to retrieve notes. Confidentiality means only an entitled reader sees a note; integrity means authorized changes are accurate and attributable; availability means a legitimate user can retrieve it when needed. These properties can conflict: a maintenance action may briefly reduce availability to preserve integrity. Security is an outcome, not a checklist of products."
    },
    {
      "type": "h3",
      "text": "Practical defensive engineering"
    },
    {
      "type": "p",
      "text": "A trust boundary is crossed when a browser sends a request to the service. Treat all caller-supplied identities and resource identifiers as untrusted; authenticate the request, then authorize the requested action using server-side state. A database access policy, audit log and tested restoration are independent layers. Threat is a possible harmful event, vulnerability is a weakness, and risk combines consequences and uncertainty. Controls have an owner, a failure mode, and observable evidence."
    },
    {
      "type": "h3",
      "text": "Worked example"
    },
    {
      "type": "p",
      "text": "An illustrative system has impact 4 and likelihood 3 on an ordinal 1–5 scale. Its teaching score is 12. A verified access control reduces modeled likelihood to 1, yielding residual score 4; impact remains 4. This multiplication is a classroom prioritization heuristic, not calibrated probability or monetary loss."
    },
    {
      "type": "h3",
      "text": "Guided practice"
    },
    {
      "type": "p",
      "text": "Change owner check, input validation and recovery drill in the control model. Identify the exposed property and which boundary needs a test. Enable all three controls and explain why risk still remains."
    },
    {
      "type": "h3",
      "text": "Interview check and model answer"
    },
    {
      "type": "p",
      "text": "**Question:** What is the security boundary or evidence requirement in this exercise, and what does a passing result prove?"
    },
    {
      "type": "p",
      "text": "**Answer:** Authentication proves an identity, not permission to every resource. A residual numerical score is a model; unknown dependencies and implementation defects remain. Verify it with negative tests and recovery evidence."
    },
    {
      "type": "h3",
      "text": "Verify your understanding"
    },
    {
      "type": "ul",
      "items": [
        "Identify the data or policy that must be trusted and what must remain untrusted.",
        "Change the specified controls and record the observed output; distinguish an observed result from an assumption.",
        "Write a positive test for intended behavior and a negative test for a forbidden or failed condition. State one limitation of the teaching model.",
        "Record the evidence without real secrets, private records or external target details."
      ]
    },
    {
      "type": "h3",
      "text": "Workbench screenshots"
    },
    {
      "type": "figure",
      "src": "/cybersecurity-content/assets/cyber01-lab.webp",
      "alt": "Security properties and layered controls workbench showing fixed fixture decision",
      "width": 1100,
      "height": 870,
      "badge": "Actual Local Workbench Capture (Not Production Evidence)",
      "caption": "Security properties and layered controls workbench showing fixed fixture decision. Captured from the supplied local workbench; not production evidence."
    },
    {
      "type": "figure",
      "src": "/cybersecurity-content/assets/cyber01-mobile.webp",
      "alt": "Security properties and layered controls workbench showing fixed fixture decision at mobile width",
      "width": 390,
      "height": 1471,
      "badge": "Actual Local Workbench Capture (Not Production Evidence)",
      "caption": "Security properties and layered controls workbench showing fixed fixture decision at mobile width. Captured from the supplied local workbench; not production evidence."
    }
  ],
  "downloads": [
    {
      "href": "/cybersecurity-content/fixtures/cybersecurity-learner-lab.zip",
      "label": "cybersecurity-learner-lab.zip"
    }
  ],
  "downloadNote": "Interactive workbenches run strictly in your browser using bounded synthetic fixtures (no real targets, scanning, exploits, credentials, malware, sockets, or backend execution). Module 12 executes real browser Web Crypto AES-GCM with ephemeral keys and fresh random nonces. Model verdicts are educational — not certifications of production security.",
  "qa": [],
  "references": [
    {
      "label": "https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final",
      "href": "https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final"
    },
    {
      "label": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
      "href": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* PREP SPACES CYBERSECURITY MASTERCLASS: MODULE 1                            */
/* Introduction to Cybersecurity and Ethical Hacking                          */
/* Academic Foundation: MIT, Stanford, CMU, UC Berkeley, Cambridge, ETH Zurich*/
/* -------------------------------------------------------------------------- */

export default function CybersecurityIntro() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cybersecurity", "intro");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(1);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'interactive-labs' | 'observation-lab' | 'case-study' | 'quiz'
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  /* -------------------------------------------------------------------------- */
  /* LAB 1: INTERACTIVE ASSET INVENTORY & CLASSIFICATION BUILDER                */
  /* -------------------------------------------------------------------------- */
  const initialAssets = [
    {
      id: "AST-01",
      name: "Student Interview Reports & Transcripts",
      owner: "Academic Operations",
      classification: "Highly restricted",
      businessPurpose: "Stores confidential evaluation reports, transcripts, and mentor feedback.",
      c: "High",
      i: "High",
      a: "Moderate",
      criticality: "Critical",
      controls: "AES-256 at rest, TLS 1.3, strict object-level server-side ACLs, immutable audit logs.",
    },
    {
      id: "AST-02",
      name: "User Authentication Credentials & Hashes",
      owner: "Identity & Platform Security",
      classification: "Highly restricted",
      businessPurpose: "Validates learner and staff credentials for platform access.",
      c: "High",
      i: "High",
      a: "High",
      criticality: "Critical",
      controls: "Argon2id password hashing, WebAuthn/Passkeys, rate limiting, MFA enforcement.",
    },
    {
      id: "AST-03",
      name: "Student Resumes & CV Documents",
      owner: "Career Services",
      classification: "Confidential",
      businessPurpose: "Job application portfolios uploaded by students.",
      c: "High",
      i: "Moderate",
      a: "Moderate",
      criticality: "High",
      controls: "Pre-signed S3 URLs with 15-minute expiry, malware scanning on upload, bucket ACL private.",
    },
    {
      id: "AST-04",
      name: "Course Video Content & Public Syllabus",
      owner: "Content Engineering",
      classification: "Public",
      businessPurpose: "Publicly visible course catalogues and promotional curriculum outlines.",
      c: "Low",
      i: "Moderate",
      a: "High",
      criticality: "Medium",
      controls: "CDN caching (Cloudflare), WAF, DDoS protection, static bucket hosting.",
    },
    {
      id: "AST-05",
      name: "PostgreSQL Production Database Cluster",
      owner: "Cloud Infrastructure / DBA",
      classification: "Highly restricted",
      businessPurpose: "Core persistence layer for all user, course, and assessment data.",
      c: "High",
      i: "High",
      a: "High",
      criticality: "Critical",
      controls: "Isolated in private VPC subnet, no public IP, encrypted EBS volumes, hourly automated backups.",
    },
    {
      id: "AST-06",
      name: "Stripe Payment Gateway API Keys",
      owner: "Finance & DevOps",
      classification: "Highly restricted",
      businessPurpose: "Processes tuition and certification subscription payments.",
      c: "High",
      i: "High",
      a: "High",
      criticality: "Critical",
      controls: "AWS Secrets Manager / HashiCorp Vault, IAM least privilege, zero hardcoded keys in git.",
    },
    {
      id: "AST-07",
      name: "Internal Staff Slack & Incident Channels",
      owner: "IT Operations",
      classification: "Internal",
      businessPurpose: "Operational coordination and engineering communication.",
      c: "Moderate",
      i: "Moderate",
      a: "Moderate",
      criticality: "Medium",
      controls: "SSO enforcement, MFA required, data retention policy 90 days, audit logs.",
    },
    {
      id: "AST-08",
      name: "Grading & Certification Microservice",
      owner: "Backend Platform Team",
      classification: "Confidential",
      businessPurpose: "Evaluates coding submissions and generates tamper-evident completion certificates.",
      c: "Moderate",
      i: "High",
      a: "Moderate",
      criticality: "High",
      controls: "Cryptographic digital signatures on certificates, server-side grading isolation, sandboxed containers.",
    },
  ];

  const [assetList, setAssetList] = useState(initialAssets);
  const [selectedAsset, setSelectedAsset] = useState(initialAssets[0]);
  const [filterClass, setFilterClass] = useState("All");

  const filteredAssets = useMemo(() => {
    if (filterClass === "All") return assetList;
    return assetList.filter((a) => a.classification === filterClass);
  }, [assetList, filterClass]);

  /* -------------------------------------------------------------------------- */
  /* LAB 2: INTERACTIVE STRIDE THREAT MODELING STUDIO                           */
  /* -------------------------------------------------------------------------- */
  const strideCategories = [
    {
      letter: "S",
      title: "Spoofing",
      concern: "Authenticity & Identity",
      color: "bg-red-50 text-red-700 border-red-200",
      description: "An adversary impersonates a valid learner, mentor, or administrative system.",
      example: "Attacker transmits forged JWT claims or session cookies to access admin endpoints.",
      mitigation: "Cryptographically signed JWTs with short expiry, asymmetric RS256/Ed25519, MFA.",
    },
    {
      letter: "T",
      title: "Tampering",
      concern: "Integrity & Non-repudiation",
      color: "bg-amber-50 text-amber-700 border-amber-200",
      description: "Malicious modification of data in transit, in memory, or at rest.",
      example: "Student modifies an HTTP POST parameter to alter their interview score from 62 to 98.",
      mitigation: "Server-side authorization validation, TLS 1.3 encryption, database write audit logs.",
    },
    {
      letter: "R",
      title: "Repudiation",
      concern: "Accountability & Auditability",
      color: "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]",
      description: "An actor performs an unauthorized action and later denies having done so.",
      example: "Admin publishes altered exam grades and claims the system malfunctioned or a hacker did it.",
      mitigation: "Append-only cryptographic audit logs, central SIEM ingestion, NTP time synchronization.",
    },
    {
      letter: "I",
      title: "Information Disclosure",
      concern: "Confidentiality & Privacy",
      color: "bg-[#FAFAFA] text-[#111111] border-[#E5E5E5]",
      description: "Exposing private records, secrets, or architecture details to unauthorized parties.",
      example: "API endpoint /api/reports/104 returns another student's full resume and interviewer notes.",
      mitigation: "Server-side ownership verification (IDOR checks), field-level redaction, encrypted backups.",
    },
    {
      letter: "D",
      title: "Denial of Service",
      concern: "Availability & Resilience",
      color: "bg-[#F4F4F5] text-[#C2410C] border-[#E5E5E5]",
      description: "Exhausting server memory, CPU, database connections, or network bandwidth.",
      example: "Attacker floods report generation endpoint with 10,000 concurrent requests.",
      mitigation: "IP & user-based rate limiting, Cloudflare WAF, asynchronous queue workers (Redis/Celery).",
    },
    {
      letter: "E",
      title: "Elevation of Privilege",
      concern: "Authorization & Least Privilege",
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      description: "A standard authenticated user gains unauthorized administrative capabilities.",
      example: "Learner appends 'isAdmin: true' in profile update JSON payload to claim staff status.",
      mitigation: "Strict schema validation (disallow mass assignment), Role-Based Access Control (RBAC).",
    },
  ];

  const [activeStride, setActiveStride] = useState(strideCategories[0]);

  /* -------------------------------------------------------------------------- */
  /* LAB 3: QUALITATIVE RISK MATRIX & TREATMENT CALCULATOR                      */
  /* -------------------------------------------------------------------------- */
  const [likelihood, setLikelihood] = useState(4); // 1-5
  const [impact, setImpact] = useState(5); // 1-5
  const [scenarioName, setScenarioName] = useState("IDOR in Student Report API (/api/reports/{id})");

  const riskScore = likelihood * impact;
  const riskTier = useMemo(() => {
    if (riskScore >= 16) return { label: "Critical", color: "bg-red-600 text-white", border: "border-red-500", action: "Immediate Emergency Hotfix (24h SLA)" };
    if (riskScore >= 10) return { label: "High", color: "bg-amber-600 text-white", border: "border-amber-500", action: "Prioritized Sprint Patch (7-day SLA)" };
    if (riskScore >= 5) return { label: "Medium", color: "bg-yellow-500 text-white", border: "border-yellow-400", action: "Schedule in Upcoming Release" };
    return { label: "Low", color: "bg-emerald-600 text-white", border: "border-emerald-500", action: "Document in Risk Register / Backlog" };
  }, [riskScore]);

  /* -------------------------------------------------------------------------- */
  /* LAB 4: RULES OF ENGAGEMENT (ROE) DRAFTER                                   */
  /* -------------------------------------------------------------------------- */
  const [roeTargetDomain, setRoeTargetDomain] = useState("app.learnsphere-staging.internal");
  const [roeIpRange, setRoeIpRange] = useState("10.0.14.0/24");
  const [roeWindowStart, setRoeWindowStart] = useState("2026-10-20 02:00 UTC");
  const [roeWindowEnd, setRoeWindowEnd] = useState("2026-10-20 06:00 UTC");
  const [roeLeadTester, setRoeLeadTester] = useState("Lead Ethical Assessor (Prepspaces)");
  const [roeEmergencyPhone, setRoeEmergencyPhone] = useState("+91-98765-43210 (Security Operations Desk)");
  const [roeCopied, setRoeCopied] = useState(false);

  const roeDocumentText = useMemo(() => {
    return `================================================================================
AUTHORIZED RULES OF ENGAGEMENT (RoE) - ETHICAL SECURITY ASSESSMENT
================================================================================
Project: LearnSphere Educational Platform Assessment
Authorization Standard: Explicit Written Permission (ISO 27001 / NIST SP 800-115)
Jurisdiction Compliance: Indian Information Technology Act 2000 (Sec 43, 66) & DPDP Act 2023

1. AUTHORIZED SCOPE & TARGETS:
   - Primary Target Host: https://${roeTargetDomain}
   - Dedicated Subnet: ${roeIpRange}
   - Target Components: Web Frontend, Public REST API, Report Generation Service.

2. EXPLICIT EXCLUSIONS (STRICTLY OUT OF BOUNDS):
   - Production Customer Database (db-prod-cluster.rds)
   - Third-Party Identity Providers (Google OAuth, GitHub SSO endpoints)
   - Payment Processors (Stripe API / payment card entry interfaces)
   - Physical Security & Social Engineering of employees or students.

3. TESTING TIMEFRAME:
   - Authorized Window: ${roeWindowStart} to ${roeWindowEnd}
   - Activity outside this defined window is strictly unauthorized.

4. PERMITTED METHODOLOGIES:
   - Non-destructive vulnerability scanning (rate limited to max 5 req/sec).
   - Authenticated role testing using synthetic test accounts (student_test1, admin_test).
   - Server-side access control validation and parameter tampering analysis.

5. PROHIBITED ACTIONS:
   - Distributed Denial of Service (DDoS) or intentional resource exhaustion.
   - Permanent data deletion, data modification, or exfiltration of real student PII.
   - Retention of any downloaded private data after proof-of-concept capture.

6. EMERGENCY CONTACTS & STOP-TEST CONDITIONS:
   - Lead Ethical Assessor: ${roeLeadTester}
   - Emergency Escalation Contact: ${roeEmergencyPhone}
   - Stop Condition: If any production service degradation, unintended data loss,
     or critical credential leak occurs, testing MUST cease immediately and notification sent.
================================================================================`;
  }, [roeTargetDomain, roeIpRange, roeWindowStart, roeWindowEnd, roeLeadTester, roeEmergencyPhone]);

  /* -------------------------------------------------------------------------- */
  /* OBSERVATION LAB: SAFE HTTP INSPECTION SIMULATOR                            */
  /* -------------------------------------------------------------------------- */
  const [simulatedEndpoint, setSimulatedEndpoint] = useState("report_idor");
  const [simulatedRole, setSimulatedRole] = useState("student_b");

  const observationEndpoints = {
    report_idor: {
      name: "GET /api/v1/student/reports/1048",
      description: "Fetching private interview report for Student ID #1048 (Alice). Currently requested by Student B (Bob, ID #1052).",
      reqHeader: `GET /api/v1/student/reports/1048 HTTP/1.1
Host: api.learnsphere.org
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwNTIsInJvbGUiOiJzdHVkZW50In0.xyz987
Accept: application/json
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)`,
      vulnerableRes: `HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 642

{
  "reportId": 1048,
  "studentName": "Alice Sharma",
  "email": "alice.s@example.edu",
  "targetRole": "Cloud Security Architect",
  "interviewScore": 94,
  "feedback": "Outstanding threat modeling skills. Needs improvement on kernel ring 0 isolation.",
  "mentorNotes": "Recommended for Tier-1 Hiring Partner fast-track."
}`,
      patchedRes: `HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8
Content-Length: 138

{
  "error": "Forbidden",
  "message": "Access Denied: You do not have permission to view report #1048. Ownership validation failed.",
  "incidentLogged": true
}`,
      flawAnalysis:
        "CRITICAL BROKEN ACCESS CONTROL (OWASP A01:2025): The backend API verifies authentication (Bob's JWT is valid) but completely fails complete mediation and object-level authorization (checking whether Bob owns report 1048).",
      mitigationCode: `// SECURE REMEDIATION IN BACKEND CONTROLLER:
async function getStudentReport(req, res) {
  const requestingUserId = req.user.userId; // Extracted from verified JWT
  const targetReportId = req.params.reportId;

  const report = await db.reports.findById(targetReportId);
  if (!report) return res.status(404).json({ error: "Report not found" });

  // STRICT OWNERSHIP CHECK:
  if (report.ownerId !== requestingUserId && req.user.role !== "academic_admin") {
    logger.warn("Unauthorized report access attempt", { requestingUserId, targetReportId });
    return res.status(403).json({ error: "Access Denied: Ownership mismatch." });
  }

  return res.json(report);
}`,
    },
    admin_exposure: {
      name: "POST /api/v1/admin/users/promote",
      description: "Submitting administrative promotion request from a normal student session.",
      reqHeader: `POST /api/v1/admin/users/promote HTTP/1.1
Host: api.learnsphere.org
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwNTIsInJvbGUiOiJzdHVkZW50In0.xyz987
Content-Type: application/json

{ "targetUserId": 1052, "newRole": "system_administrator" }`,
      vulnerableRes: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "message": "User 1052 promoted to system_administrator successfully.",
  "effectiveImmediately": true
}`,
      patchedRes: `HTTP/1.1 401 Unauthorized / 403 Forbidden
Content-Type: application/json

{
  "error": "Forbidden",
  "message": "Role 'student' lacks 'users:manage_roles' capability.",
  "securityAlertDispatched": true
}`,
      flawAnalysis:
        "ELEVATION OF PRIVILEGE & INSECURE DIRECT OBJECT MODIFICATION: The frontend hides the 'Admin Panel' button, but the API endpoint was left exposed without role verification.",
      mitigationCode: `// SECURE ROLE-BASED ACCESS CONTROL (RBAC) MIDDLEWARE:
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient privileges" });
    }
    next();
  };
}

// Router definition:
router.post('/admin/users/promote', authenticateJWT, requireRole('super_admin'), promoteUserHandler);`,
    },
  };

  const [activeSimulationMode, setActiveSimulationMode] = useState("vulnerable"); // 'vulnerable' | 'patched'

  /* -------------------------------------------------------------------------- */
  /* QUIZ & ASSESSMENT (10 UNIVERSITY-INFORMED QUESTIONS DIRECTLY FROM SYLLABUS)*/
  /* -------------------------------------------------------------------------- */
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleSelectOption = (questionId, optionIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="cybersecurity" currentModuleId="intro" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cybersecurity" currentModuleId="intro" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#FF6B2C] selection:text-white">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 md:px-8">
        {/* Top Global Navigation Bar */}
        <ModuleNav
          track="cybersecurity"
          currentModuleId="intro"
        />

        {/* Hero Header Card */}
        <header className="mb-8 rounded-xl border border-[#E5E5E5] bg-white/85 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1 font-mono text-[11px] font-bold text-[#C2410C] uppercase tracking-wider">
              <Shield size={12} className="text-[#FF6B2C]" />
              Course: Cybersecurity Masterclass
            </span>
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono font-medium text-[#555555]">
              Module 1 of 24 · Foundation Module
            </span>
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono font-medium text-[#555555]">
              MIT / Stanford / CMU / Berkeley / Cambridge / ETH
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono font-bold text-emerald-700">
              Beginner to Professional · 10–12 Hours
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
            Introduction to Cybersecurity and Ethical Hacking
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#555555] max-w-4xl leading-relaxed">
            Establish the core foundation for professional security engineering. Learn why systems fail, how defenders evaluate adversarial risk, how ethical hackers conduct authorized assessments, and how organizations protect information, infrastructure, and privacy.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#E5E5E5]/80">
            <div className="p-3 rounded-xl bg-[#FAFAFA]/80 border border-[#E5E5E5]/70">
              <span className="font-mono text-[11px] text-[#6B6B6B] uppercase block font-semibold">Duration</span>
              <span className="text-sm font-bold text-[#111111]">10–12 Hours</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFAFA]/80 border border-[#E5E5E5]/70">
              <span className="font-mono text-[11px] text-[#6B6B6B] uppercase block font-semibold">Track</span>
              <span className="text-sm font-bold text-[#111111]">Foundations</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFAFA]/80 border border-[#E5E5E5]/70">
              <span className="font-mono text-[11px] text-[#6B6B6B] uppercase block font-semibold">Curriculum</span>
              <span className="text-sm font-bold text-[#111111]">MIT / Stanford Standard</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFAFA]/80 border border-[#E5E5E5]/70">
              <span className="font-mono text-[11px] text-[#6B6B6B] uppercase block font-semibold">Interactive Labs</span>
              <span className="text-sm font-bold text-[#111111]">4 Simulation Sandboxes</span>
            </div>
          </div>
        </header>

        {/* Tab Navigation Controls */}
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-3">
          {[
            { id: "theory", label: "Curriculum & Deep Theory (Parts A–P)", icon: BookOpen },
            { id: "interactive-labs", label: "Interactive Labs (Asset, STRIDE & RoE)", icon: Workflow },
            { id: "observation-lab", label: "Safe Observation Lab (HTTP/API)", icon: Terminal },
            { id: "case-study", label: "Applied Case Study: LearnSphere", icon: FileText },
            { id: "quiz", label: "Assessment & Quiz (10 Questions)", icon: Award },
            { id: "assignment", label: "Capstone Assignment & Rubric", icon: ListChecks }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-[#111111] text-white shadow-stone-900/10"
                    : "bg-white text-[#555555] hover:bg-[#F4F4F5]/80 border border-[#E5E5E5]/70"
                }`}
              >
                <Icon size={15} className={isActive ? "text-[#FF6B2C]" : "text-neutral-400"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: CURRICULUM & DEEP THEORY (PARTS A THROUGH P)                 */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "theory" && (
          <div className="space-y-8">
            {/* Quick In-Page Subtopic Navigation Bar */}
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5] shadow-2xs flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-[11px] font-bold text-[#6B6B6B] uppercase font-mono px-2 shrink-0">
                Jump to Part:
              </span>
              {[
                { id: "part-a", label: "A: Cybersecurity & Mindset" },
                { id: "part-b", label: "B: CIA Triad & Controls" },
                { id: "part-c", label: "C: Assets & Risk Math" },
                { id: "part-d", label: "D: Threat Actors" },
                { id: "part-e", label: "E: Attack Surface" },
                { id: "part-f", label: "F: STRIDE Modeling" },
                { id: "part-g", label: "G: Defensive Principles" },
                { id: "part-h", label: "H: Frameworks (NIST/OWASP)" },
                { id: "part-i-j", label: "I & J: Ethics & Law in India" },
                { id: "part-k", label: "K: Security Toolkit & Sandbox" },
                { id: "part-p", label: "P: University References" },
              ].map((sub) => (
                <a
                  key={sub.id}
                  href={`#${sub.id}`}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#555555] hover:bg-[#F4F4F5] hover:text-[#C2410C] transition whitespace-nowrap border border-transparent hover:border-[#E5E5E5]"
                >
                  {sub.label}
                </a>
              ))}
            </div>
            {/* Overview Card: Learning Objectives */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1 font-mono text-[11px] font-bold text-[#C2410C]">
                  <Sparkles size={13} />
                  Foundational Competencies
                </span>
                <span className="text-xs text-[#6B6B6B] font-mono">12 Core Objectives</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Module Learning Objectives & Academic Outcomes
              </h2>
              <p className="mt-2 text-sm text-[#555555] leading-relaxed">
                By the conclusion of this foundational module, learners will be able to systematically analyze security scenarios using university-standard methods rather than tool-centric guesswork:
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  "Distinguish cybersecurity, information security, computer security, and ethical hacking.",
                  "Master CIA triad, authentication, authorization, auditability, privacy, and non-repudiation.",
                  "Differentiate assets, threats, vulnerabilities, exploits, attack surfaces, and residual risk.",
                  "Analyze threat actor capabilities, motivations, opportunities, and constraints.",
                  "Map system attack surfaces and identify high-risk trust boundaries.",
                  "Build practical threat models using the STRIDE classification framework.",
                  "Apply Saltzer & Schroeder principles: least privilege, defense in depth, secure by default.",
                  "Contrast ethical hacking, vulnerability scanning, penetration testing, and red teaming.",
                  "Draft professional rules of engagement, scopes, stop conditions, and evidence plans.",
                  "Leverage industry frameworks: NIST CSF 2.0, OWASP Top 10:2025, and MITRE ATT&CK.",
                  "Conduct safe, non-destructive security observations in isolated lab environments.",
                  "Formulate structured vulnerability reports with actionable defensive mitigations.",
                ].map((obj, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 rounded-xl border border-[#E5E5E5]/70 bg-[#FAFAFA]/70 p-3.5">
                    <CheckCircle2 size={16} className="text-[#C2410C] shrink-0 mt-0.5" />
                    <span className="text-xs text-[#555555] leading-relaxed font-medium">{obj}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* PART A: Understanding Cybersecurity */}
            <section id="part-a" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Shield size={14} />
                <span>Part A — Understanding Cybersecurity</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 1.1: What is Cybersecurity?
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                <strong>Cybersecurity</strong> is the discipline of protecting digital systems, networks, applications, cloud infrastructure, hardware devices, and sensitive data from unauthorized access, misuse, modification, disruption, disclosure, or destruction. It is not merely a technical layer—it encompasses people, engineering processes, formal security policies, cryptography, and systemic risk governance.
              </p>

              <div className="mt-6 rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-5">
                <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                  <Database size={16} className="text-[#C2410C]" />
                  <span>The Holistic Banking Application Analogy</span>
                </h3>
                <p className="mt-2 text-xs text-[#555555] leading-relaxed">
                  A common beginner mistake is assuming a banking application is "secure" because its login page enforces HTTPS and requires a password. A professional security engineer recognizes that cybersecurity must defend the entire interconnected lifecycle:
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs text-[#555555]">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Customer identities, biometric passkeys, and account balances</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Payment transaction integrity and double-spend prevention</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Backend microservice APIs, database queries, and caching tiers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Employee administrative access, VPN portals, and privileged IAM roles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Cloud VPC subnets, automated immutable backups, and SIEM audit logs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                    <span>Business continuity and transaction availability during active incidents</span>
                  </div>
                </div>
              </div>

              {/* Table: Infosec vs Cybersec */}
              <div className="mt-6 overflow-x-auto">
                <h3 className="text-sm font-bold text-[#111111] mb-3">
                  1.1.2 Information Security vs. Cybersecurity vs. Specialized Disciplines
                </h3>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#F4F4F5]/70 text-[#555555] font-bold">
                      <th className="p-3">Discipline</th>
                      <th className="p-3">Primary Concern</th>
                      <th className="p-3">Concrete Enterprise Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Information Security (InfoSec)</td>
                      <td className="p-3 text-[#555555]">Protecting information in any form (digital, physical paper, spoken)</td>
                      <td className="p-3 text-[#555555]">Enforcing shredding policies for paper resumes alongside encrypted digital archives</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Cybersecurity</td>
                      <td className="p-3 text-[#555555]">Defending interconnected digital systems, networks, communications, and data</td>
                      <td className="p-3 text-[#555555]">Defending an online education platform from API abuse, DDoS, and account takeover</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Computer Security</td>
                      <td className="p-3 text-[#555555]">Protecting operating systems, software runtimes, memory, and physical hardware</td>
                      <td className="p-3 text-[#555555]">Hardware ring isolation, kernel syscall validation, and OS access control lists</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Network Security</td>
                      <td className="p-3 text-[#555555]">Securing transmission channels, packet routing, and perimeter boundaries</td>
                      <td className="p-3 text-[#555555]">Firewall packet filtering, VLAN segmentation, TLS encryption, and WireGuard VPNs</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Application Security (AppSec)</td>
                      <td className="p-3 text-[#555555]">Eliminating design and coding vulnerabilities in software and APIs</td>
                      <td className="p-3 text-[#555555]">Parameterized SQL queries, output encoding, CSRF protection, and JWT validation</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Cloud Security</td>
                      <td className="p-3 text-[#555555]">Securing cloud virtualization, IAM policies, serverless, and object storage</td>
                      <td className="p-3 text-[#555555]">Restricting S3 bucket policies from public read, auditing IAM roles, and VPC peering</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Operational Security (OPSEC)</td>
                      <td className="p-3 text-[#555555]">Protecting critical organizational processes and unclassified critical information</td>
                      <td className="p-3 text-[#555555]">Restricting dissemination of internal architecture diagrams and incident runbooks</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Lesson 1.2: Adversarial Mindset */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                  <Eye size={14} />
                  <span>Lesson 1.2 — The Cybersecurity Mindset: Adversarial Engineering</span>
                </div>
                <h3 className="text-lg font-bold text-[#111111]">
                  Ordinary Software Engineering vs. Adversarial Security Engineering
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed">
                  In traditional software engineering, developers verify functional correctness: <em>"Does this feature work as intended when a legitimate user enters valid data?"</em> Security engineering requires a fundamentally adversarial mindset: <em>"How can an adversary deliberately violate the implicit assumptions of this system to gain unauthorized advantage?"</em>
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      q: "1. What are we protecting?",
                      desc: "Identify critical assets: customer data, cryptographic keys, business availability, and reputation.",
                    },
                    {
                      q: "2. Who or what threatens them?",
                      desc: "Model threat actors: cybercriminals, malicious insiders, automated bots, and supply-chain flaws.",
                    },
                    {
                      q: "3. How could something fail?",
                      desc: "Discover unmediated trust boundaries, weak session handling, race conditions, or bad defaults.",
                    },
                    {
                      q: "4. How do we prevent & recover?",
                      desc: "Architect defense-in-depth, configure complete mediation, ingest logs, and test recovery backups.",
                    },
                  ].map((card, i) => (
                    <div key={i} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-4">
                      <h4 className="text-xs font-bold text-[#C2410C]">{card.q}</h4>
                      <p className="mt-1 text-xs text-[#555555] leading-normal">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* PART B: Core Security Principles (CIA Triad & Beyond) */}
            <section id="part-b" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Lock size={14} />
                <span>Part B — Core Security Principles & The CIA Triad</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 2.1: The CIA Triad (Confidentiality, Integrity, Availability)
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                As emphasized in computer systems curricula at MIT (6.858) and UC Berkeley, the <strong>CIA Triad</strong> forms the core mental model for defining security requirements and assessing incident impact.
              </p>

              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/60 p-5">
                  <div className="flex items-center gap-2 text-[#111111] font-bold text-sm mb-2">
                    <Lock size={16} />
                    <span>1. Confidentiality</span>
                  </div>
                  <p className="text-xs text-[#111111] font-semibold mb-2">Prevent Unauthorized Disclosure</p>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Information is accessible only to authorized entities. If a student can view another student's private resume or interview feedback, confidentiality is broken.
                  </p>
                  <div className="mt-3 pt-3 border-t border-[#E5E5E5]/80 text-[11px] text-[#555555] space-y-1">
                    <p><strong>Threats:</strong> IDOR, data leaks, eavesdropping, weak permissions.</p>
                    <p><strong>Defenses:</strong> TLS 1.3, AES-256, RBAC, data minimization.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-sm mb-2">
                    <ShieldCheck size={16} />
                    <span>2. Integrity</span>
                  </div>
                  <p className="text-xs text-amber-950 font-semibold mb-2">Prevent Unauthorized Modification</p>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Data and systems remain accurate, complete, and protected against unauthorized changes. A student must never be able to alter their verified exam score via an API request.
                  </p>
                  <div className="mt-3 pt-3 border-t border-amber-200/80 text-[11px] text-[#555555] space-y-1">
                    <p><strong>Threats:</strong> Parameter tampering, SQLi, MITM attacks, unauthorized updates.</p>
                    <p><strong>Defenses:</strong> Cryptographic hashes (SHA-256), HMACs, digital signatures, audit trails.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-2">
                    <Activity size={16} />
                    <span>3. Availability</span>
                  </div>
                  <p className="text-xs text-emerald-950 font-semibold mb-2">Ensure Authorized Access When Needed</p>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Authorized users can access systems, services, and data reliably. If a DDoS attack or ransomware knocks out the learning platform during an exam window, availability is lost.
                  </p>
                  <div className="mt-3 pt-3 border-t border-emerald-200/80 text-[11px] text-[#555555] space-y-1">
                    <p><strong>Threats:</strong> SYN floods, resource exhaustion, ransomware, server crashes.</p>
                    <p><strong>Defenses:</strong> Redundancy, auto-scaling, CDN caching, rate limiting, disaster recovery.</p>
                  </div>
                </div>
              </div>

              {/* Lesson 2.2: Extended Security Properties */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <h3 className="text-sm sm:text-base font-bold text-[#111111] mb-3">
                  Lesson 2.2: Extended Security Properties Beyond CIA
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      title: "Authentication",
                      sub: "Who is making the request?",
                      desc: "Verifying identity claims via passwords, WebAuthn passkeys, TOTP MFA, or digital certificates. Crucial: Authentication is NOT authorization.",
                    },
                    {
                      title: "Authorization",
                      sub: "What is this identity permitted to do?",
                      desc: "Validating access permissions. An authenticated student must still be prevented from reading other users' reports or invoking administrative APIs.",
                    },
                    {
                      title: "Accountability & Auditability",
                      sub: "Who did what, and can we prove it?",
                      desc: "Binding critical actions to identities with tamper-evident, append-only logs containing timestamps, source IPs, actions, and results.",
                    },
                    {
                      title: "Non-Repudiation",
                      sub: "Inability to credibly deny an action",
                      desc: "Providing cryptographic proof (e.g. asymmetric digital signatures) preventing an entity from denying they authored a message or transaction.",
                    },
                    {
                      title: "Privacy",
                      sub: "Appropriate data governance",
                      desc: "Controlling the lawful collection, usage, retention, consent, and deletion of personal identifiable information (PII) under DPDP/GDPR.",
                    },
                    {
                      title: "Authenticity",
                      sub: "Is this entity or artifact genuine?",
                      desc: "Ensuring an executable binary, firmware image, or API response has not been forged or swapped by an adversary.",
                    },
                  ].map((prop, idx) => (
                    <div key={idx} className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                      <h4 className="text-xs font-bold text-[#111111]">{prop.title}</h4>
                      <p className="text-[11px] text-[#C2410C] font-semibold">{prop.sub}</p>
                      <p className="mt-1.5 text-xs text-[#555555] leading-normal">{prop.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lesson 2.3: Controls Taxonomy */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <h3 className="text-sm sm:text-base font-bold text-[#111111] mb-3">
                  Lesson 2.3: Security Policies, Mechanisms & Controls Taxonomy
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Preventive Controls</span>
                    <p className="text-[#555555] mt-1">Stop an unwanted event before it occurs (e.g., input validation, MFA, least-privilege IAM policies, firewalls).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Detective Controls</span>
                    <p className="text-[#555555] mt-1">Identify and alert on suspicious activity as it happens (e.g., SIEM alerts, IDS/IPS sensors, integrity monitors).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Corrective Controls</span>
                    <p className="text-[#555555] mt-1">Remediate problems and mitigate damage after an event (e.g., automated patching, isolating infected pods, revoking tokens).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Deterrent Controls</span>
                    <p className="text-[#555555] mt-1">Discourage malicious behavior (e.g., login warning banners, legal notices, visible audit tracking).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Recovery Controls</span>
                    <p className="text-[#555555] mt-1">Restore systems and business operations back to normal (e.g., immutable offline backups, disaster recovery sites).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">Compensating Controls</span>
                    <p className="text-[#555555] mt-1">Alternative safeguards deployed when primary controls cannot be immediately implemented (e.g., WAF virtual patching).</p>
                  </div>
                </div>
              </div>
            </section>

            {/* PART C: Assets, Threats, Vulnerabilities, and Risk */}
            <section id="part-c" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <AlertTriangle size={14} />
                <span>Part C — Assets, Threats, Vulnerabilities & Risk</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 3.1: The Security Risk Relationship Chain
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Security professionals never use the terms <em>vulnerability</em>, <em>threat</em>, and <em>risk</em> interchangeably. They represent distinct links in an analytical chain:
              </p>

              {/* Risk Chain Visual */}
              <div className="mt-6 grid gap-2 sm:grid-cols-5 text-center">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#6B6B6B] font-mono">1. Asset</div>
                  <div className="text-xs font-bold text-[#111111] mt-1">Valuable Target</div>
                  <p className="text-[11px] text-[#6B6B6B] mt-1">Student interview reports</p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#6B6B6B] font-mono">2. Threat</div>
                  <div className="text-xs font-bold text-red-600 mt-1">Potential Harm</div>
                  <p className="text-[11px] text-[#6B6B6B] mt-1">Adversary accessing data</p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#6B6B6B] font-mono">3. Vulnerability</div>
                  <div className="text-xs font-bold text-amber-600 mt-1">System Flaw</div>
                  <p className="text-[11px] text-[#6B6B6B] mt-1">API lacks ownership check</p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#6B6B6B] font-mono">4. Risk Scenario</div>
                  <div className="text-xs font-bold text-[#C2410C] mt-1">Threat Exploits Flaw</div>
                  <p className="text-[11px] text-[#6B6B6B] mt-1">Competitor views PII</p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#6B6B6B] font-mono">5. Defense Control</div>
                  <div className="text-xs font-bold text-emerald-600 mt-1">Reduces Risk</div>
                  <p className="text-[11px] text-[#6B6B6B] mt-1">Server-side authorization</p>
                </div>
              </div>

              {/* Lesson 3.2: Qualitative Risk Assessment */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <h3 className="text-sm sm:text-base font-bold text-[#111111] mb-2">
                  Lesson 3.2: Qualitative Security Risk Modeling
                </h3>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4 font-mono text-xs text-[#111111]">
                  <p className="font-bold">Risk Priority ≈ Likelihood × Impact</p>
                  <p className="text-[11px] text-[#555555] mt-1 font-sans">
                    Risk is evaluated in business context. A critical vulnerability in a disposable sandbox with zero sensitive data carries much lower risk than an identical vulnerability on an internet-facing payment or student records database.
                  </p>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">1. Mitigate</span>
                    <p className="text-[#555555] mt-1">Deploy safeguards (code fixes, rate limits, firewalls) to reduce likelihood or impact.</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">2. Avoid</span>
                    <p className="text-[#555555] mt-1">Decommission or eliminate the high-risk feature or activity entirely.</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">3. Transfer / Share</span>
                    <p className="text-[#555555] mt-1">Shift financial liability (e.g., cyber insurance or outsourcing to a compliant vendor).</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] p-3 bg-white">
                    <span className="font-bold text-[#C2410C]">4. Accept</span>
                    <p className="text-[#555555] mt-1">Formally acknowledge and sign off on residual risk by an authorized executive owner.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* PART D: Threat Actors and the Threat Landscape */}
            <section id="part-d" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <UserCheck size={14} />
                <span>Part D — Threat Actors and the Threat Landscape</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 4.1 & 4.2: Threat Actor Profiles & Capabilities
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Adversaries possess varying levels of capability, resources, motivation, and time constraints. Threat modeling requires assessing whether a threat scenario is plausible given the actor's real-world profile:
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    type: "Cybercriminals (eCrime)",
                    mot: "Financial gain & extortion",
                    ex: "Ransomware deployment, credential theft, banking fraud, credit card carding.",
                  },
                  {
                    type: "Nation-State Operators (APTs)",
                    mot: "Geopolitics, espionage & disruption",
                    ex: "Long-term stealth persistence, intellectual property theft, critical infrastructure attacks.",
                  },
                  {
                    type: "Malicious Insiders",
                    mot: "Revenge, bribery or financial gain",
                    ex: "Disgruntled engineer exfiltrating user database or selling privileged credentials.",
                  },
                  {
                    type: "Accidental Insiders",
                    mot: "Human error (no malice)",
                    ex: "Developer accidentally committing AWS root API keys to a public GitHub repository.",
                  },
                  {
                    type: "Hacktivists",
                    mot: "Ideological, political or environmental",
                    ex: "Website defacement, public credential dumps, and volumetric DDoS campaigns.",
                  },
                  {
                    type: "Opportunistic Attackers",
                    mot: "Low-hanging fruit & bragging rights",
                    ex: "Automated scripts scanning the IPv4 internet for default admin passwords or exposed phpMyAdmin.",
                  },
                ].map((actor, i) => (
                  <div key={i} className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                    <h4 className="text-xs font-bold text-[#111111]">{actor.type}</h4>
                    <p className="text-[11px] text-[#C2410C] font-semibold mt-0.5">Motivation: {actor.mot}</p>
                    <p className="mt-1.5 text-xs text-[#555555] leading-normal">{actor.ex}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* PART E: Attack Surfaces & Trust Boundaries */}
            <section id="part-e" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Layers size={14} />
                <span>Part E — Attack Surfaces, Entry Points & Trust Boundaries</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 5.1 & 5.2: Mapping Trust Boundaries
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                An <strong>attack surface</strong> is the totality of accessible pathways into a system. A <strong>trust boundary</strong> is an architectural perimeter where code on one side operates under different privileges or security assumptions from code on the other.
              </p>

              {/* Architecture Diagram */}
              <div className="mt-6 rounded-xl border border-[#D4D4D8] bg-[#111111] p-5 text-white font-mono text-xs overflow-x-auto">
                <div className="text-[#C2410C] font-bold mb-2">// ARCHITECTURAL TRUST BOUNDARIES (LearnSphere Example)</div>
                <pre className="text-neutral-300 leading-relaxed">
{` [UNTRUSTED ZONE]                    [DMZ / EDGE TIER]                     [TRUSTED INTERNAL TIER]
 +------------------+                +-------------------+                 +----------------------+
 | User Web Browser | --- HTTPS ---> | Cloudflare / WAF  | ---> TLS 1.3 -> | Next.js API Gateway  |
 | (Client JS / UI) |                | (DDoS, Rate Limit)|                 | (Session & Route)    |
 +------------------+                +-------------------+                 +----------------------+
          |                                                                           |
          |  (Untrusted Input)                                     [TRUST BOUNDARY 2: Inter-Service]
          v                                                                           v
 [TRUST BOUNDARY 1: External to Perimeter]                                 +----------------------+
                                                                           | Report Microservice  |
                                                                           | (Strict Object ACLs) |
                                                                           +----------------------+
                                                                               |              |
                                                     [TRUST BOUNDARY 3: DB]    v              v
                                                                        +----------+    +-----------+
                                                                        | Postgres |    | AWS S3    |
                                                                        | (Private)|    | (Encrypted|
                                                                        +----------+    +-----------+`}
                </pre>
              </div>

              <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
                <h4 className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                  <Info size={14} className="text-[#C2410C]" />
                  <span>The Fundamental Principle of Trust Boundaries</span>
                </h4>
                <p className="mt-1 text-xs text-[#555555] leading-relaxed">
                  Never trust input merely because it originates from an internal microservice, a logged-in user, or a client application. <strong>Client-side checks are usability conveniences, not security controls.</strong> All authorization, input validation, and business logic enforcement must be completely mediated on the server side of the trust boundary.
                </p>
              </div>
            </section>

            {/* PART F: Threat Modeling & STRIDE */}
            <section id="part-f" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Workflow size={14} />
                <span>Part F — Threat Modeling with the STRIDE Framework</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 6.1–6.3: Proactive Threat Modeling & STRIDE
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                As taught in MIT 6.858 and Carnegie Mellon 15-330, threat modeling enables engineers to identify design flaws <em>before</em> code is deployed. The 10-step threat modeling lifecycle guides systematic analysis:
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {strideCategories.map((cat, idx) => (
                  <div key={idx} className={`rounded-xl border p-4 ${cat.color}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-black text-sm">{cat.letter} — {cat.title}</span>
                      <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-white/70">
                        {cat.concern}
                      </span>
                    </div>
                    <p className="text-xs leading-normal">{cat.description}</p>
                    <div className="mt-2.5 pt-2 border-t border-black/10 text-[11px] space-y-1">
                      <p><strong>Example:</strong> {cat.example}</p>
                      <p className="font-medium text-black"><strong>Mitigation:</strong> {cat.mitigation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* PART G: Fundamental Defensive Principles (Saltzer & Schroeder) */}
            <section id="part-g" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <ShieldCheck size={14} />
                <span>Part G — Fundamental Defensive Principles</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 7.1–7.9: Architectural Principles of Secure Systems
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Derived from the landmark Saltzer and Schroeder (1975) security design principles and modern Zero Trust architecture:
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.1 Least Privilege</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Every user, process, and microservice must possess only the minimum permissions required to perform authorized duties. Database services should not run as root.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.2 Defense in Depth</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Deploy layered, overlapping safeguards so that the failure of any single control (e.g. WAF bypass) is mitigated by subsequent layers (e.g. server-side checks, DB encryption).
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.3 Secure by Default</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Systems must ship in the most secure configuration out of the box. Users should not be required to manually discover and disable dangerous default settings.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.4 Fail-Safe Defaults</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    When an authorization or authentication check encounters an exception or fails, access must default to DENY, rather than defaulting to ALLOW.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.5 Complete Mediation</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Every access attempt to every resource must be checked every time. Prior authentication must not be implicitly trusted across subsequent resource requests.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.6 Separation of Duties</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    High-impact administrative actions (such as publishing official exam certifications or transferring funds) require multiple distinct authorizations to prevent single-account abuse.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.7 Attack Surface Minimization</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Disable unused network ports, decommission legacy API versions, strip unnecessary debugging endpoints, and uninstall unneeded dependencies.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.8 Zero Trust Architecture</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    <em>"Never trust, always verify."</em> Network location (e.g. being inside the corporate office or VPN) confers zero implicit trust. Every request must be authenticated, authorized, and encrypted.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="font-bold text-[#111111]">7.9 Security vs. Usability</h4>
                  <p className="text-[#555555] mt-1 leading-relaxed">
                    Security controls that introduce impossible friction lead users to seek insecure workarounds. Good engineering designs intuitive controls (e.g. WebAuthn biometric passkeys).
                  </p>
                </div>
              </div>
            </section>

            {/* PART H: Industry Frameworks (NIST CSF 2.0, OWASP Top 10, MITRE ATT&CK) */}
            <section id="part-h" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Compass size={14} />
                <span>Part H — Industry Security Frameworks</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 8.1–8.3: NIST CSF 2.0, OWASP Top 10:2025 & MITRE ATT&CK
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Professional cybersecurity engineering relies on standardized global frameworks to structure governance, defensive engineering, and adversarial modeling:
              </p>

              {/* NIST CSF 2.0 */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-[#111111] mb-3 flex items-center gap-2">
                  <Award size={16} className="text-[#C2410C]" />
                  <span>NIST Cybersecurity Framework 2.0 (The Six Core Functions)</span>
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 text-xs">
                  {[
                    { fn: "GOVERN", color: "border-[#FFD4C0] bg-[#FFF4EE] text-[#9A3412]", desc: "Policies, roles, risk governance, oversight, and organizational strategy." },
                    { fn: "IDENTIFY", color: "border-[#E5E5E5] bg-[#FAFAFA] text-[#111111]", desc: "Asset inventories, business dependencies, risk assessments, and vulnerability tracking." },
                    { fn: "PROTECT", color: "border-emerald-200 bg-emerald-50 text-emerald-900", desc: "Access control, identity management, encryption, training, and secure configuration." },
                    { fn: "DETECT", color: "border-amber-200 bg-amber-50 text-amber-900", desc: "Continuous monitoring, SIEM log analysis, and anomaly detection." },
                    { fn: "RESPOND", color: "border-red-200 bg-red-50 text-red-900", desc: "Incident analysis, containment, mitigation, and stakeholder communication." },
                    { fn: "RECOVER", color: "border-cyan-200 bg-cyan-50 text-cyan-900", desc: "Restoration of operations, backups verification, and lessons learned." },
                  ].map((item, idx) => (
                    <div key={idx} className={`rounded-xl border p-3.5 ${item.color}`}>
                      <div className="font-black text-xs">{item.fn}</div>
                      <p className="mt-1 text-[11px] leading-relaxed opacity-90">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* OWASP Top 10:2025 Table */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <h3 className="text-sm font-bold text-[#111111] mb-3 flex items-center gap-2">
                  <Globe size={16} className="text-[#C2410C]" />
                  <span>OWASP Top 10:2025 — Essential Web Application Risks</span>
                </h3>
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  {[
                    { id: "A01:2025", name: "Broken Access Control", desc: "Users acting outside intended permissions (e.g. IDOR, viewing unauthorized reports)." },
                    { id: "A02:2025", name: "Security Misconfiguration", desc: "Default accounts, open S3 buckets, exposed debug endpoints, verbose error messages." },
                    { id: "A03:2025", name: "Software Supply Chain Failures", desc: "Compromised third-party npm/pip libraries, poisoned dependencies, untrusted build CI." },
                    { id: "A04:2025", name: "Cryptographic Failures", desc: "Weak algorithms (MD5, SHA1), hardcoded keys, transmission over unencrypted HTTP." },
                    { id: "A05:2025", name: "Injection", desc: "Untrusted input executed as commands: SQLi, OS Command Injection, LDAP injection." },
                    { id: "A06:2025", name: "Insecure Design", desc: "Architectural flaws existing prior to code implementation (missing threat models)." },
                    { id: "A07:2025", name: "Authentication Failures", desc: "Credential stuffing, weak passwords, missing MFA, session fixation." },
                    { id: "A08:2025", name: "Software or Data Integrity Failures", desc: "Insecure deserialization, unverified auto-updates, CI/CD pipeline tampering." },
                    { id: "A09:2025", name: "Security Logging and Alerting Failures", desc: "Failures to record critical security events, lack of real-time SOC alerting." },
                    { id: "A10:2025", name: "Mishandling of Exceptional Conditions", desc: "Improper exception handling, unhandled edge conditions leading to bypasses." },
                  ].map((owasp, idx) => (
                    <div key={idx} className="flex items-start gap-2 rounded-xl border border-[#E5E5E5] bg-white p-3">
                      <span className="font-mono font-bold text-[#C2410C] shrink-0">{owasp.id}</span>
                      <div>
                        <div className="font-bold text-[#111111]">{owasp.name}</div>
                        <div className="text-[11px] text-[#6B6B6B] mt-0.5">{owasp.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* PART I & J: Ethical Hacking, Law, & Ethics in India */}
            <section id="part-i-j" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <FileCode size={14} />
                <span>Part I & J — Ethical Hacking, Law & Responsible Disclosure</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 9.1–10.3: The Ethical Hacking Lifecycle & Legal Framework
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Hacking simply means making a computer system behave in ways its creators did not anticipate. <strong>The presence or absence of explicit authorization is what determines legality and ethics:</strong>
              </p>

              {/* 7-Stage Ethical Hacking Lifecycle */}
              <div className="mt-6 grid gap-2 sm:grid-cols-7 text-center">
                {[
                  { step: "01", name: "Auth & Scope", desc: "Written RoE & boundaries" },
                  { step: "02", name: "Planning & Recon", desc: "Passive intelligence gathering" },
                  { step: "03", name: "Threat Analysis", desc: "Developing attack hypotheses" },
                  { step: "04", name: "Validation", desc: "Least-intrusive safe testing" },
                  { step: "05", name: "Evidence & Impact", desc: "PoC capture & risk assessment" },
                  { step: "06", name: "Reporting", desc: "Actionable remediation steps" },
                  { step: "07", name: "Retest & Close", desc: "Validating fixes & closure" },
                ].map((st, i) => (
                  <div key={i} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                    <div className="text-sm font-black text-[#C2410C] font-mono">{st.step}</div>
                    <div className="text-xs font-bold text-[#111111] mt-1">{st.name}</div>
                    <p className="text-[10px] text-[#6B6B6B] mt-0.5">{st.desc}</p>
                  </div>
                ))}
              </div>

              {/* Legal Awareness for India */}
              <div className="mt-8 rounded-xl border border-red-200 bg-red-50/50 p-5">
                <h3 className="text-sm font-bold text-red-950 flex items-center gap-2">
                  <AlertOctagon size={16} className="text-red-600" />
                  <span>Mandatory Legal Awareness for Learners in India</span>
                </h3>
                <div className="mt-3 space-y-2 text-xs text-[#555555] leading-relaxed">
                  <p>
                    <strong>1. Information Technology Act, 2000 (as amended):</strong> Sections 43, 66, and 66B strictly criminalize unauthorized access, data copying, introduction of malware, and system disruption. Accessing a computer system without prior written authorization constitutes a cognizable offense carrying heavy fines and imprisonment.
                  </p>
                  <p>
                    <strong>2. Digital Personal Data Protection (DPDP) Act, 2023 & DPDP Rules 2025:</strong> Imposes strict obligations on Data Fiduciaries regarding personal student/customer data. Unlawful processing, unauthorized exfiltration, or failure to protect personal data incurs penalties up to ₹250 Crores.
                  </p>
                  <p>
                    <strong>3. CERT-In Cybersecurity Directives:</strong> The Indian Computer Emergency Response Team (CERT-In) mandates 6-hour incident reporting for critical cybersecurity occurrences and operates the official Responsible Vulnerability Disclosure and Coordination Policy (RVDCP).
                  </p>
                  <div className="mt-3 pt-3 border-t border-red-200 font-bold text-red-900">
                    Mandatory Golden Rule: Never scan, probe, fuzz, or test any live public website or service simply because it is accessible on the internet. Testing without explicit written authorization is illegal. All lab work must occur in authorized, instructor-provided sandboxes.
                  </div>
                </div>
              </div>
            </section>

            {/* PART K: Security Tools: Purpose Before Operation */}
            <section id="part-k" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Terminal size={14} />
                <span>Part K — Security Tools: Purpose Before Operation</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Lesson 11.1 & 11.2: The Core Security Toolkit & Safe Sandboxes
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                A dangerous beginner anti-pattern is downloading automated tools (like Burp Suite or Nmap) and running them blindly without understanding underlying protocols or application states. <strong>Students must learn each tool's diagnostic purpose, input requirements, output interpretation, and fundamental limitations before running commands:</strong>
              </p>

              {/* Tools Purpose Matrix */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#F4F4F5]/70 text-[#555555] font-bold">
                      <th className="p-3">Tool</th>
                      <th className="p-3">Core Purpose</th>
                      <th className="p-3">Primary Inputs & Outputs</th>
                      <th className="p-3">Critical Limitation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Linux CLI (Bash)</td>
                      <td className="p-3 text-[#555555]">File inspection, permission audits, process monitoring, grep text extraction</td>
                      <td className="p-3 text-[#555555]">Shell commands, piping, grep, awk → Structured console streams</td>
                      <td className="p-3 text-[#555555]">Requires understanding UNIX permissions, process states, and filesystem hierarchy</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Browser DevTools</td>
                      <td className="p-3 text-[#555555]">Inspecting DOM structure, cookies, storage, client JS, and HTTP request headers</td>
                      <td className="p-3 text-[#555555]">Live web page → Network waterfall, headers, cookies, console logs</td>
                      <td className="p-3 text-[#555555]">Restricted to client execution; cannot view backend code or server logic</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Wireshark</td>
                      <td className="p-3 text-[#555555]">Deep packet analysis, decapsulation, protocol dissection, timing analysis</td>
                      <td className="p-3 text-[#555555]">Live NIC traffic or PCAP capture file → Frame decapsulation tree</td>
                      <td className="p-3 text-[#555555]">Cannot inspect encrypted TLS payloads without premaster session secret keys</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Nmap</td>
                      <td className="p-3 text-[#555555]">Network exploration, host discovery, open port enumeration, service fingerprinting</td>
                      <td className="p-3 text-[#555555]">Target IP or CIDR block → Open TCP/UDP ports, service banners</td>
                      <td className="p-3 text-[#555555]">Active SYN probes can trigger IDS alarms or be dropped by stateful firewalls</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Burp Suite / OWASP ZAP</td>
                      <td className="p-3 text-[#555555]">Intercepting HTTP proxy, parameter tampering, session token modification, API analysis</td>
                      <td className="p-3 text-[#555555]">Client HTTP/S traffic → Intercepted requests, payloads, response diffs</td>
                      <td className="p-3 text-[#555555]">Requires root CA certificate installation in browser to inspect HTTPS traffic</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Docker Sandboxes</td>
                      <td className="p-3 text-[#555555]">Isolated, ephemeral, reproducible security lab environments and targets</td>
                      <td className="p-3 text-[#555555]">Dockerfile / Compose YAML → Isolated container sandbox with synthetic data</td>
                      <td className="p-3 text-[#555555]">Containers share host kernel; requires correct network bridge configuration</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Git & Version Control</td>
                      <td className="p-3 text-[#555555]">Auditing code diffs, tracking commits, detecting committed credentials or API keys</td>
                      <td className="p-3 text-[#555555]">Repository commits, diffs → Change history, commit authorship, secret flags</td>
                      <td className="p-3 text-[#555555]">Cannot prevent secrets from being pushed unless pre-commit hooks are enforced</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Danger of Tool-First Thinking Warning Box */}
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
                <span className="font-bold flex items-center gap-1.5 text-amber-900 mb-1">
                  <AlertTriangle size={15} className="text-amber-600" />
                  The Danger of Tool-First Thinking & Automated Scanners:
                </span>
                <p className="leading-relaxed">
                  A tool's output is not proof of a vulnerability. Automated scanners produce significant false positives, miss deep business-logic flaws (like IDOR or flawed workflows), and misinterpret application context. An ethical security assessor treats tool outputs merely as <em>hypotheses</em> requiring rigorous, safe, manual verification within scope.
                </p>
              </div>

              {/* Lesson 11.2: The First Practical Environment */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <h3 className="text-lg font-extrabold text-[#111111] mb-2 flex items-center gap-2">
                  <Play size={18} className="text-[#C2410C]" />
                  <span>Lesson 11.2: The First Practical Environment: OWASP Juice Shop on Localhost</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  The internationally recognized gold standard for ethical web security learning is the <strong>OWASP Juice Shop</strong>. It simulates a modern e-commerce application with realistic architectural weaknesses in an authorized, instructor-guided sandbox:
                </p>

                <div className="mt-4 p-4 rounded-xl bg-[#111111] text-neutral-200 font-mono text-xs border border-[#111111]">
                  <div className="flex items-center justify-between text-neutral-400 pb-2 border-b border-[#111111] mb-2">
                    <span className="font-bold text-emerald-400">SAFE LOCALHOST DOCKER DEPLOYMENT</span>
                    <button
                      onClick={() => copyCode("docker run --rm -p 3000:3000 bkimminich/juice-shop", "docker-cmd")}
                      className="text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCodeId === "docker-cmd" ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      <span>{copiedCodeId === "docker-cmd" ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="text-neutral-300">docker run --rm -p 3000:3000 bkimminich/juice-shop</pre>
                  <div className="mt-2 text-[11px] text-neutral-400">
                    Runs locally on http://localhost:3000. Completely isolated from external networks with zero route to production data.
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
                  <span className="text-xs font-bold text-[#111111] block mb-2">
                    Prepspaces 7-Point Lab Safety Checklist (Before Any Exercise):
                  </span>
                  <div className="grid gap-2 sm:grid-cols-2 text-[11px] text-[#555555]">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>1. Confirm target is owned or explicitly authorized in writing.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>2. Establish exact permitted ports, endpoints, and rate limits.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>3. Use synthetic accounts only; never use personal credentials.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>4. Ensure complete network isolation from production databases.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>5. Maintain a 1-command reset or container teardown procedure.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>6. Cease testing immediately if any service degradation occurs.</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:col-span-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>7. Document findings responsibly without hoarding or retaining private payloads.</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* PART P: Recommended Learning Resources & Academic Citations */}
            <section id="part-p" className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <BookOpen size={14} />
                <span>Part P — Recommended University Resources & Standard Citations</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Academic Foundations & Official Standards
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                The curriculum of this foundational module is synthesized from publicly available university materials and international standards bodies:
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    inst: "MIT OpenCourseWare",
                    course: "6.858: Computer Systems Security",
                    focus: "Threat models, buffer overflows, isolation, web security, privilege separation.",
                    url: "https://ocw.mit.edu/courses/6-858-computer-systems-security-fall-2014/",
                  },
                  {
                    inst: "Carnegie Mellon University",
                    course: "15-330 / 18-730: Intro to Computer Security",
                    focus: "Security principles, Saltzer-Schroeder design, authentication, network defense.",
                    url: "https://www.csd.cmu.edu/course/15330/s26",
                  },
                  {
                    inst: "Stanford University",
                    course: "CS155: Computer and Network Security",
                    focus: "Web security, cryptography fundamentals, defensive engineering, browser models.",
                    url: "https://cs155.stanford.edu/syllabus.html",
                  },
                  {
                    inst: "NIST (National Institute of Standards)",
                    course: "Cybersecurity Framework 2.0 (CSF 2.0)",
                    focus: "The six core functions: Govern, Identify, Protect, Detect, Respond, Recover.",
                    url: "https://www.nist.gov/cyberframework",
                  },
                  {
                    inst: "OWASP Foundation",
                    course: "OWASP Top 10:2025 Web Application Security",
                    focus: "Industry-standard consensus on critical web vulnerabilities and remediations.",
                    url: "https://top10.owasp.org/2025/",
                  },
                  {
                    inst: "MITRE Corporation",
                    course: "MITRE ATT&CK® Enterprise Framework",
                    focus: "Adversary tactics, techniques, and common knowledge based on real-world observations.",
                    url: "https://attack.mitre.org/",
                  },
                  {
                    inst: "CERT-In (Govt. of India)",
                    course: "Responsible Vulnerability Disclosure Policy (RVDCP)",
                    focus: "Official Indian policy for reporting and remediating vulnerabilities legally.",
                    url: "https://www.cert-in.org.in/RVDCP.jsp",
                  },
                ].map((res, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#C2410C] uppercase">{res.inst}</span>
                      <h3 className="text-xs font-extrabold text-[#111111] mt-1">{res.course}</h3>
                      <p className="text-[11px] text-[#555555] mt-2 leading-relaxed">{res.focus}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E5E5E5]">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#111111] hover:text-[#C2410C] transition"
                      >
                        <span>Explore Syllabus</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: INTERACTIVE LABS SUITE (ASSET, STRIDE, RISK MATRIX, ROE)     */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "interactive-labs" && (
          <div className="space-y-8">
            {/* Lab 1: Asset Inventory Studio */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                    <Database size={14} />
                    <span>Lab 1: Asset Inventory & Sensitivity Matrix Builder</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                    Enterprise Asset Catalog & Criticality Scoring
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#6B6B6B]">Filter Classification:</span>
                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="rounded-xl border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111]"
                  >
                    <option value="All">All Categories ({assetList.length})</option>
                    <option value="Public">Public</option>
                    <option value="Internal">Internal</option>
                    <option value="Confidential">Confidential</option>
                    <option value="Highly restricted">Highly restricted</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {/* Asset List */}
                <div className="space-y-2 lg:col-span-1 max-h-[460px] overflow-y-auto pr-1">
                  {filteredAssets.map((asset) => {
                    const isSelected = selectedAsset.id === asset.id;
                    return (
                      <div
                        key={asset.id}
                        onClick={() => setSelectedAsset(asset)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#C2410C] bg-[#F4F4F5]"
                            : "border-[#E5E5E5] bg-[#FAFAFA]/50 hover:bg-[#F4F4F5]/60"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-[#111111]">{asset.id}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              asset.classification === "Highly restricted"
                                ? "bg-red-100 text-red-700"
                                : asset.classification === "Confidential"
                                ? "bg-amber-100 text-amber-700"
                                : asset.classification === "Internal"
                                ? "bg-[#F4F4F5] text-[#111111]"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {asset.classification}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#111111] mt-1 line-clamp-1">
                          {asset.name}
                        </div>
                        <div className="text-[11px] text-[#6B6B6B] mt-0.5">Owner: {asset.owner}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Asset Details */}
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-5 lg:col-span-2">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#C2410C]">{selectedAsset.id}</span>
                      <h3 className="text-base font-bold text-[#111111]">{selectedAsset.name}</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#111111] text-white">
                      Criticality: {selectedAsset.criticality}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
                    <div>
                      <span className="text-[#6B6B6B] font-semibold">Asset Custodian / Owner:</span>
                      <p className="font-bold text-[#111111] mt-0.5">{selectedAsset.owner}</p>
                    </div>
                    <div>
                      <span className="text-[#6B6B6B] font-semibold">Data Classification Tier:</span>
                      <p className="font-bold text-[#111111] mt-0.5">{selectedAsset.classification}</p>
                    </div>
                  </div>

                  <div className="mt-4 text-xs">
                    <span className="text-[#6B6B6B] font-semibold">Business Purpose & Function:</span>
                    <p className="text-[#555555] mt-0.5 leading-relaxed">{selectedAsset.businessPurpose}</p>
                  </div>

                  {/* CIA Impact Rating */}
                  <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
                    <span className="text-xs font-bold text-[#111111]">CIA Triad Protection Priorities:</span>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70">
                        <span className="text-[10px] font-bold text-[#111111] uppercase block">Confidentiality</span>
                        <span className="font-black text-[#111111] text-sm mt-0.5 block">{selectedAsset.c}</span>
                      </div>
                      <div className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70">
                        <span className="text-[10px] font-bold text-amber-800 uppercase block">Integrity</span>
                        <span className="font-black text-amber-950 text-sm mt-0.5 block">{selectedAsset.i}</span>
                      </div>
                      <div className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70">
                        <span className="text-[10px] font-bold text-emerald-800 uppercase block">Availability</span>
                        <span className="font-black text-emerald-950 text-sm mt-0.5 block">{selectedAsset.a}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E5E5E5] text-xs">
                    <span className="text-[#6B6B6B] font-semibold">Mandatory Security Controls:</span>
                    <p className="font-mono text-xs text-[#111111] bg-white p-2.5 rounded-xl border border-[#E5E5E5] mt-1 leading-relaxed">
                      {selectedAsset.controls}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Lab 2: STRIDE Matrix Studio */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Workflow size={14} />
                <span>Lab 2: STRIDE Threat Modeling Matrix</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111] mb-4">
                Interactive STRIDE Scenario Analyzer
              </h2>

              <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none">
                {strideCategories.map((c) => (
                  <button
                    key={c.letter}
                    onClick={() => setActiveStride(c)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeStride.letter === c.letter
                        ? "bg-[#111111] text-white"
                        : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                    }`}
                  >
                    {c.letter} — {c.title}
                  </button>
                ))}
              </div>

              <div className={`p-6 rounded-xl border ${activeStride.color}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-lg font-black">
                    {activeStride.letter} : {activeStride.title} Threat Analysis
                  </h3>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white">
                    Primary Concern: {activeStride.concern}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed">{activeStride.description}</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="p-4 rounded-xl bg-white border border-black/10">
                    <span className="font-bold text-red-700 block mb-1">Plausible Exploitation Scenario:</span>
                    <p className="text-[#555555] leading-relaxed">{activeStride.example}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-black/10">
                    <span className="font-bold text-emerald-800 block mb-1">Architectural Mitigation:</span>
                    <p className="text-[#555555] leading-relaxed">{activeStride.mitigation}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Lab 3: Qualitative Risk Matrix & CVSS Calculator */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Gauge size={14} />
                <span>Lab 3: Qualitative Risk Matrix & Treatment Engine</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111] mb-4">
                Risk Priority = Likelihood × Impact
              </h2>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#555555] block mb-1">Scenario Under Review:</label>
                    <input
                      type="text"
                      value={scenarioName}
                      onChange={(e) => setScenarioName(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] bg-white p-2.5 text-xs text-[#111111] font-medium"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-[#555555] mb-1">
                      <span>Likelihood (Feasibility & Reachability):</span>
                      <span className="text-[#C2410C]">{likelihood} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={likelihood}
                      onChange={(e) => setLikelihood(parseInt(e.target.value))}
                      className="w-full accent-[#C2410C]"
                    />
                    <div className="flex justify-between text-[10px] text-neutral-400 mt-0.5">
                      <span>1: Rare / Airgapped</span>
                      <span>3: Feasible Authenticated</span>
                      <span>5: Unauthenticated Internet</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-[#555555] mb-1">
                      <span>Impact (Data Loss, Legal & Reputational):</span>
                      <span className="text-[#C2410C]">{impact} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={impact}
                      onChange={(e) => setImpact(parseInt(e.target.value))}
                      className="w-full accent-[#C2410C]"
                    />
                    <div className="flex justify-between text-[10px] text-neutral-400 mt-0.5">
                      <span>1: Minimal Internal</span>
                      <span>3: Moderate Downtime</span>
                      <span>5: Catastrophic PII Breach</span>
                    </div>
                  </div>
                </div>

                {/* Risk Calculation Scorecard */}
                <div className={`p-6 rounded-xl border ${riskTier.border} bg-[#FAFAFA]/80 flex flex-col justify-between`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] font-mono">
                        Composite Risk Rating
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${riskTier.color}`}>
                        {riskTier.label} Risk
                      </span>
                    </div>
                    <div className="mt-3 text-4xl font-black text-[#111111]">
                      Score: {riskScore} <span className="text-lg text-neutral-400 font-normal">/ 25</span>
                    </div>
                    <p className="mt-2 text-xs text-[#555555] font-medium leading-relaxed">
                      Evaluated for: <em>"{scenarioName}"</em>
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
                    <span className="text-xs font-bold text-[#111111] block mb-1">Recommended Treatment:</span>
                    <p className="text-xs text-[#C2410C] font-bold">{riskTier.action}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Lab 4: Rules of Engagement Drafter */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                    <FileText size={14} />
                    <span>Lab 4: Ethical Rules of Engagement (RoE) Drafter</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                    Authorization Charter & Scoping Generator
                  </h2>
                </div>

                <button
                  onClick={() => {
                    copyCode(roeDocumentText, "roe-doc");
                    setRoeCopied(true);
                    setTimeout(() => setRoeCopied(false), 2000);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
                >
                  {roeCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{roeCopied ? "Copied RoE" : "Copy RoE Contract"}</span>
                </button>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-3 text-xs lg:col-span-1">
                  <div>
                    <label className="font-bold text-[#555555] block mb-1">Target Host / FQDN:</label>
                    <input
                      type="text"
                      value={roeTargetDomain}
                      onChange={(e) => setRoeTargetDomain(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] p-2 text-[#111111] bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#555555] block mb-1">Authorized Subnet:</label>
                    <input
                      type="text"
                      value={roeIpRange}
                      onChange={(e) => setRoeIpRange(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] p-2 text-[#111111] bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#555555] block mb-1">Authorized Time Window:</label>
                    <input
                      type="text"
                      value={roeWindowStart}
                      onChange={(e) => setRoeWindowStart(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] p-2 text-[#111111] bg-white mb-1"
                    />
                    <input
                      type="text"
                      value={roeWindowEnd}
                      onChange={(e) => setRoeWindowEnd(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] p-2 text-[#111111] bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#555555] block mb-1">Emergency Operations Desk:</label>
                    <input
                      type="text"
                      value={roeEmergencyPhone}
                      onChange={(e) => setRoeEmergencyPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D4D8] p-2 text-[#111111] bg-white"
                    />
                  </div>
                </div>

                {/* Formatted RoE Output */}
                <div className="lg:col-span-2 rounded-xl bg-[#111111] p-4 text-neutral-200 font-mono text-xs overflow-x-auto max-h-[380px]">
                  <pre className="leading-relaxed whitespace-pre-wrap">{roeDocumentText}</pre>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: OBSERVATION LAB (SAFE HTTP & API INSPECTION SIMULATOR)       */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "observation-lab" && (
          <div className="space-y-8">
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Terminal size={14} />
                <span>Lab 3: Security Observation in a Controlled Lab</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Safe HTTP Traffic & Access Control Inspection
              </h2>
              <p className="mt-2 text-sm text-[#555555] leading-relaxed">
                In this safe learning environment, students observe raw HTTP requests and responses to understand why authorization flaws occur. <strong>No real exploits are performed; this demonstrates how to formulate security observations from evidence.</strong>
              </p>

              {/* Endpoint Selector */}
              <div className="mt-6 flex gap-2 border-b border-[#E5E5E5] pb-3">
                <button
                  onClick={() => setSimulatedEndpoint("report_idor")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simulatedEndpoint === "report_idor"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-[#555555] border border-[#E5E5E5]"
                  }`}
                >
                  Test 1: Student Private Report Access (IDOR)
                </button>
                <button
                  onClick={() => setSimulatedEndpoint("admin_exposure")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simulatedEndpoint === "admin_exposure"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-[#555555] border border-[#E5E5E5]"
                  }`}
                >
                  Test 2: Administrative Privilege Endpoint Check
                </button>
              </div>

              {/* Simulation Mode Toggle (Vulnerable vs Patched) */}
              <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-semibold text-[#555555]">
                  Inspecting: <strong>{observationEndpoints[simulatedEndpoint].name}</strong>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-1 text-xs">
                  <button
                    onClick={() => setActiveSimulationMode("vulnerable")}
                    className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      activeSimulationMode === "vulnerable"
                        ? "bg-red-600 text-white shadow-2xs"
                        : "text-[#555555] hover:text-[#111111]"
                    }`}
                  >
                    Vulnerable Server Response
                  </button>
                  <button
                    onClick={() => setActiveSimulationMode("patched")}
                    className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      activeSimulationMode === "patched"
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : "text-[#555555] hover:text-[#111111]"
                    }`}
                  >
                    Remediated Server Response
                  </button>
                </div>
              </div>

              {/* HTTP Request & Response Viewer */}
              <div className="mt-4 grid gap-4 lg:grid-cols-2 font-mono text-xs">
                {/* Outgoing HTTP Request */}
                <div className="rounded-xl bg-[#111111] p-4 text-neutral-200 border border-[#111111]">
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 pb-2 border-b border-[#111111] mb-2">
                    <span className="font-bold text-[#C2410C]">OUTGOING HTTP REQUEST (DevTools / Proxy)</span>
                    <span>Client: Bob (#1052)</span>
                  </div>
                  <pre className="whitespace-pre-wrap leading-relaxed text-neutral-300">
                    {observationEndpoints[simulatedEndpoint].reqHeader}
                  </pre>
                </div>

                {/* Incoming HTTP Response */}
                <div className="rounded-xl bg-[#111111] p-4 text-neutral-200 border border-[#111111]">
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 pb-2 border-b border-[#111111] mb-2">
                    <span className={`font-bold ${activeSimulationMode === "vulnerable" ? "text-red-400" : "text-emerald-400"}`}>
                      {activeSimulationMode === "vulnerable" ? "VULNERABLE RESPONSE (Flawed)" : "PATCHED RESPONSE (Secure)"}
                    </span>
                    <span>Server Status</span>
                  </div>
                  <pre className="whitespace-pre-wrap leading-relaxed text-neutral-300">
                    {activeSimulationMode === "vulnerable"
                      ? observationEndpoints[simulatedEndpoint].vulnerableRes
                      : observationEndpoints[simulatedEndpoint].patchedRes}
                  </pre>
                </div>
              </div>

              {/* Flaw Analysis & Remediation Box */}
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 text-xs text-red-950">
                  <span className="font-bold block mb-1">Security Observation & Technical Root Cause:</span>
                  <p className="leading-relaxed">{observationEndpoints[simulatedEndpoint].flawAnalysis}</p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-4 text-neutral-200 font-mono text-xs">
                  <div className="flex items-center justify-between text-neutral-400 pb-2 border-b border-[#111111] mb-2">
                    <span className="font-bold text-emerald-400">DEFENSIVE REMEDIATION (Node.js / Express Example)</span>
                    <button
                      onClick={() => copyCode(observationEndpoints[simulatedEndpoint].mitigationCode, "remedy-code")}
                      className="text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Copy size={12} />
                      <span>Copy Fix</span>
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap leading-relaxed text-neutral-300">
                    {observationEndpoints[simulatedEndpoint].mitigationCode}
                  </pre>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: APPLIED CASE STUDY (LEARN SPHERE PLATFORM ASSESSMENT)         */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "case-study" && (
          <div className="space-y-8">
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <FileText size={14} />
                <span>Part L — Comprehensive Applied Case Study</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                LearnSphere Fictional Educational Platform Security Review
              </h2>
              <p className="mt-2 text-sm text-[#555555] leading-relaxed">
                <strong>Context:</strong> LearnSphere is a fictional online platform providing mock interviews, resume feedback, and personalized assessment reports. Recently, a student reported that changing an ID parameter in the URL revealed another student's private interview report. Internal audits also revealed exposed administrative endpoints.
              </p>

              {/* Tasks Breakdown Accordion/Grid */}
              <div className="mt-6 space-y-4">
                {[
                  {
                    task: "Task 1: Asset Inventory",
                    desc: "Identified 8 critical assets: Learner identities, authentication credentials/passkeys, resume files, interview transcripts, scores, admin API keys, PostgreSQL DB, and service availability.",
                  },
                  {
                    task: "Task 2: Security Objectives Mapping",
                    desc: "Confidentiality protects resumes and interview notes; Integrity prevents score tampering; Availability ensures uninterrupted mock interview rooms during scheduled slots.",
                  },
                  {
                    task: "Task 3: Threat Analysis (5 Plausible Scenarios)",
                    desc: "1) Cross-account report disclosure via IDOR; 2) Session hijacking via missing Secure/SameSite cookie flags; 3) Unauthorized student-to-admin role elevation; 4) Public S3 bucket credential leak; 5) Resource exhaustion DoS on report PDF generator.",
                  },
                  {
                    task: "Task 4: Threat Model & Trust Boundaries",
                    desc: "Established 3 distinct trust boundaries: 1) Client browser to API Gateway (HTTPS + WAF); 2) API Gateway to internal microservices (Mutual TLS + JWT verification); 3) Microservices to database and S3 (IAM roles + encryption).",
                  },
                  {
                    task: "Task 5: Risk Assessment & Prioritization",
                    desc: "IDOR on interview reports: Likelihood 4, Impact 5 -> Score 20 (Critical). Admin role elevation: Likelihood 3, Impact 5 -> Score 15 (High). Missing rate limit on login: Likelihood 4, Impact 3 -> Score 12 (Medium).",
                  },
                  {
                    task: "Task 6: Defensive Recommendations",
                    desc: "Deploy server-side ownership checks on all report routes; enforce role-based access control (RBAC) middleware; disallow mass assignment in user updates; migrate static credentials to AWS Secrets Manager.",
                  },
                  {
                    task: "Task 7: Incident Response Triage Plan",
                    desc: "1. Contain: Temporarily disable report sharing endpoint. 2. Preserve: Snapshot API access logs for forensic review. 3. Scope: Identify all report IDs accessed by unauthorized user IDs. 4. Remediate & Retest. 5. Notify affected data principals in compliance with DPDP Act 2023.",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                    <h3 className="text-xs font-bold text-[#C2410C] uppercase font-mono">{item.task}</h3>
                    <p className="mt-1 text-xs text-[#555555] leading-relaxed font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 5: ASSESSMENT & QUIZ (10 QUESTIONS)                            */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "quiz" && (
          <div className="space-y-8">
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                    <Award size={14} />
                    <span>Part N — Module 1 Assessment Checkpoint</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                    University-Informed Knowledge Verification (10 Questions)
                  </h2>
                </div>

                {quizSubmitted && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#555555]">Your Score:</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black ${
                        calculateScore() >= 8
                          ? "bg-emerald-600 text-white"
                          : calculateScore() >= 6
                          ? "bg-amber-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {calculateScore()} / 10 ({((calculateScore() / 10) * 100).toFixed(0)}%)
                    </span>
                  </div>
                )}
              </div>

              {/* Assessment Weighting Table */}
              <div className="mb-6 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs">
                <span className="font-bold text-[#111111] block mb-2 font-mono uppercase text-[11px]">
                  Suggested Module 1 Evaluation Weighting
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px]">
                  <div className="bg-white p-2 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block">Theory & Terms</span>
                    <strong className="text-[#111111] font-mono">20%</strong>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block">CIA & Risk</span>
                    <strong className="text-[#111111] font-mono">20%</strong>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block">Threat Modeling</span>
                    <strong className="text-[#C2410C] font-mono">25%</strong>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block">Ethical RoE</span>
                    <strong className="text-[#111111] font-mono">15%</strong>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-[#E5E5E5] col-span-2 sm:col-span-1">
                    <span className="text-[#6B6B6B] block">Case Study</span>
                    <strong className="text-[#111111] font-mono">20%</strong>
                  </div>
                </div>
              </div>

              {/* Quiz Questions List */}
              <div className="space-y-6">
                {quizQuestions.map((q) => {
                  const userAnswer = quizAnswers[q.id];
                  const isAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-xl border transition-all ${
                        quizSubmitted
                          ? userAnswer === q.correctIndex
                            ? "border-emerald-200 bg-emerald-50/40"
                            : "border-red-200 bg-red-50/40"
                          : "border-[#E5E5E5] bg-[#FAFAFA]/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs sm:text-sm font-bold text-[#111111] leading-snug">
                          {q.id}. {q.question}
                        </h3>
                        {quizSubmitted && (
                          <span className="shrink-0 mt-0.5">
                            {userAnswer === q.correctIndex ? (
                              <CheckCircle2 size={16} className="text-emerald-600" />
                            ) : (
                              <XCircle size={16} className="text-red-600" />
                            )}
                          </span>
                        )}
                      </div>

                      {/* Options */}
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          let optClasses =
                            "w-full text-left p-3 rounded-xl border text-xs font-medium transition cursor-pointer flex items-center justify-between ";

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optClasses += "border-emerald-500 bg-emerald-100 text-emerald-950 font-bold";
                            } else if (userAnswer === optIdx) {
                              optClasses += "border-red-500 bg-red-100 text-red-950 line-through";
                            } else {
                              optClasses += "border-[#E5E5E5] bg-white/70 text-[#6B6B6B]";
                            }
                          } else {
                            if (userAnswer === optIdx) {
                              optClasses += "border-[#C2410C] bg-orange-100 text-[#C2410C] font-bold";
                            } else {
                              optClasses += "border-[#E5E5E5] bg-white hover:border-[#D4D4D8] text-[#555555]";
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={optClasses}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <span className="text-[10px] font-bold text-emerald-700 uppercase ml-2">Correct</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation */}
                      {quizSubmitted && (
                        <div className="mt-3 pt-3 border-t border-[#E5E5E5]/80 text-xs text-[#555555] leading-relaxed bg-white/60 p-3 rounded-xl">
                          <strong className="text-[#111111]">Academic Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Submission & Retake Buttons */}
              <div className="mt-6 flex items-center justify-between border-t border-[#E5E5E5] pt-4">
                <div className="text-xs text-[#6B6B6B]">
                  {Object.keys(quizAnswers).length} of {quizQuestions.length} answered
                </div>

                {!quizSubmitted ? (
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(quizAnswers).length === 0}
                    className="px-6 py-2.5 rounded-xl bg-[#111111] text-white font-bold text-xs hover:bg-[#C2410C] transition cursor-pointer disabled:opacity-50"
                  >
                    Submit Assessment
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setQuizSubmitted(false);
                      setQuizAnswers({});
                    }}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Retake Quiz</span>
                  </button>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 6: CAPSTONE ASSIGNMENT & RUBRIC (PART O)                        */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "assignment" && (
          <div className="space-y-8">
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <ListChecks size={14} />
                <span>Part O — Final Assignment & Completion Criteria</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Foundation Security Assessment Deliverable
              </h2>
              <p className="mt-2 text-sm text-[#555555] leading-relaxed">
                Students receive a fictional web application architecture and business specification. Before any active or offensive testing is permitted, they must produce a professional, formal Preliminary Security Assessment Report.
              </p>

              {/* Required Deliverables Checklist */}
              <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-5">
                <h3 className="text-sm font-bold text-[#111111] mb-3 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#C2410C]" />
                  <span>The Ten Required Assessment Deliverables:</span>
                </h3>
                <div className="grid gap-2 sm:grid-cols-2 text-xs text-[#555555]">
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">1.</span>
                    <span>Executive Summary explaining business context, scope, and key risks.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">2.</span>
                    <span>Asset Inventory with 4-tier data classification and owner mapping.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">3.</span>
                    <span>System Architecture Diagram clearly labeling all trust boundaries.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">4.</span>
                    <span>STRIDE Threat Register containing at least 5 plausible attack scenarios.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">5.</span>
                    <span>Quantitative / Qualitative Risk Matrix with justified ratings.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">6.</span>
                    <span>Actionable Defensive Controls mapped to individual threat scenarios.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">7.</span>
                    <span>Proposed Verification & Retesting Plan with expected defensive outcomes.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">8.</span>
                    <span>Signed Authorization and Rules of Engagement (RoE) charter document.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">9.</span>
                    <span>Coordinated Responsible Vulnerability Disclosure & incident triage plan.</span>
                  </div>
                  <div className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#C2410C] font-mono">10.</span>
                    <span>Explicit Statement of Assumptions, testing boundaries, and limitations.</span>
                  </div>
                </div>
              </div>

              {/* Grading Rubric Table */}
              <div className="mt-8">
                <h3 className="text-sm font-bold text-[#111111] mb-3">
                  Formal Academic Grading Rubric (100% Total)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E5E5] bg-[#F4F4F5]/70 text-[#555555] font-bold">
                        <th className="p-3">Criterion</th>
                        <th className="p-3 text-center">Weight</th>
                        <th className="p-3">Distinction Standard (85–100%)</th>
                        <th className="p-3">Pass Standard (50–69%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Security Concepts & Terminology</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">15%</td>
                        <td className="p-3 text-[#555555]">Flawless precision distinguishing assets, threats, vulnerabilities, and CIA properties with zero conflation.</td>
                        <td className="p-3 text-[#6B6B6B]">Correctly uses common terms but occasionally confuses threat vectors with vulnerabilities.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Asset Identification & Classification</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">15%</td>
                        <td className="p-3 text-[#555555]">Comprehensive catalog of 8+ assets with rigorous business justifications and 4-tier data classification.</td>
                        <td className="p-3 text-[#6B6B6B]">Lists basic database and credentials with generic classification rationale.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Threat Model & Architecture</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">20%</td>
                        <td className="p-3 text-[#555555]">Complete architectural diagram with clearly defined trust boundaries and all 6 STRIDE threat categories analyzed.</td>
                        <td className="p-3 text-[#6B6B6B]">Architecture is partially diagrammed; STRIDE analysis misses 2 or more threat categories.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Risk Prioritization</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">15%</td>
                        <td className="p-3 text-[#555555]">Likelihood and impact scores are quantitatively justified with realistic exploitation and financial harm context.</td>
                        <td className="p-3 text-[#6B6B6B]">Scores assigned subjectively without clear distinction between impact and exploitability.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Mitigation Quality</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">15%</td>
                        <td className="p-3 text-[#555555]">Concrete, implementable defensive recommendations (Saltzer-Schroeder principles, code snippets, WAF rules).</td>
                        <td className="p-3 text-[#6B6B6B]">Recommends generic high-level fixes (e.g. "make it secure") without implementation detail.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Ethics, RoE & Data Handling</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">10%</td>
                        <td className="p-3 text-[#555555]">Strict adherence to Indian IT Act 2000, DPDP Act 2023, clear stop conditions, and synthetic data guidelines.</td>
                        <td className="p-3 text-[#6B6B6B]">Mentions ethics but omits stop conditions or Indian legal compliance nuances.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#111111]">Documentation & Reporting</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C2410C]">10%</td>
                        <td className="p-3 text-[#555555]">Professional, executive-ready formatting, concise executive summary, and clear verification steps.</td>
                        <td className="p-3 text-[#6B6B6B]">Informal report structure lacking clear executive summary or verification criteria.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Completion Standard */}
              <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5]/70 p-4 text-xs text-[#555555] leading-relaxed">
                <strong>Completion Standard:</strong> A learner must demonstrate that they can reason like a defensive security engineer before they act like a penetration tester. Merely knowing the names of automated tools without being able to connect a finding to an asset, assess business risk, and formulate a verifiable mitigation will not earn a passing practical grade.
              </div>
            </section>
          </div>
        )}

        <CybersecurityPhase8Supplement data={PHASE8_CYBER_MOD_01_DATA} />

        {/* Next Module Navigation Footer */}
        <div className="module-footer-nav mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6">
          <div />
          <button
            onClick={() => navigate("/learning/cybersecurity/networking")}
            className="flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-xs font-bold text-white hover:bg-[#111111] transition cursor-pointer"
          >
            <span>Next: Module 2 (Networking for Cybersecurity)</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
