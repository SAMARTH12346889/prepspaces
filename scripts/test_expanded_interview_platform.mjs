/**
 * Comprehensive Verification Suite for Expanded PrepSpaces AI Interview Platform
 * Covers:
 * 1. Core 10 course preservation & backend/frontend catalog parity
 * 2. 60 additional technical categories + 11 general/role modes + 30 company profiles
 * 3. Every real module (>= 8 unique domain-accurate questions, Jaccard < 0.48, difficulties)
 * 4. API endpoints (/catalog, /companies, /categories/:id, /questions, POST /, /answers, /end)
 * 5. Metadata filtering (categoryId, companyId, moduleId, subtopicId, experienceLevel, difficulty, interviewRound, role)
 * 6. Context-aware rubric evaluation & offline fallback safety
 */

import app from "../backend/src/index.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";
import {
  PREPSPACES_COURSES,
  TECHNICAL_CATEGORIES,
  GENERAL_ROLE_MODES,
  COMPANY_PROFILES,
  ALL_INTERVIEW_CATEGORIES,
  getRolesForConfig,
  getRoundsForConfig,
} from "../backend/src/config/courseInterviewConfig.js";
import {
  PREPSPACES_COURSES as FE_COURSES,
  ALL_INTERVIEW_CATEGORIES as FE_CATEGORIES,
  COMPANY_PROFILES as FE_COMPANIES,
} from "../src/config/courseInterviewConfig.js";
import { COURSE_INTERVIEW_BANK } from "../backend/src/data/courseInterviewBank.js";
import {
  EXPANDED_INTERVIEW_BANK,
  COMPANY_INTERVIEW_BANK,
  getExpandedBankStats,
} from "../backend/src/data/expandedInterviewBank.js";
import { evaluateWithLocalRubric, buildFinalReport } from "../backend/src/services/aiEvaluationService.js";
import { parseInterviewPrefillParams, buildInterviewUrl } from "../src/utils/interviewParams.js";
import { allocateInterviewQuestions } from "../src/services/questionBankService.js";

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(desc, condition) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${desc}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${desc}`);
  }
}

function tokenize(str) {
  return new Set(
    String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function jaccard(a, b) {
  const sa = tokenize(a);
  const sb = tokenize(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / (sa.size + sb.size - inter);
}

async function runTests() {
  console.log("=== EXPANDED INTERVIEW PLATFORM TEST SUITE ===\n");
  const mockEnv = { ENVIRONMENT: "test", PREPSPACES_DB: null };

  console.log("1. Catalog Completeness & Core 10 Preservation...");
  assert("Preserves exactly 10 existing PrepSpaces core courses", PREPSPACES_COURSES.length === 10);
  assert("Frontend & backend PREPSPACES_COURSES match 1:1", FE_COURSES.length === PREPSPACES_COURSES.length);
  assert("Includes all 60 additional technical categories", TECHNICAL_CATEGORIES.length === 60);
  assert("Includes all 11 general & role-based modes", GENERAL_ROLE_MODES.length === 11);
  assert("Includes all 30 company simulation profiles", COMPANY_PROFILES.length === 30);
  assert("Total categories = 82 (10 + 60 + 11 + company-specific)", ALL_INTERVIEW_CATEGORIES.length === 82);
  assert("Frontend & backend catalog categories & companies align", FE_CATEGORIES.length === 82 && FE_COMPANIES.length === 30);

  console.log("\n2. Question Bank Coverage & Intra-Module Non-Similarity...");
  const stats = getExpandedBankStats();
  assert(`Expanded domain + company questions loaded (${stats.totalExpandedQuestions})`, stats.totalExpandedQuestions >= 6900);

  let coreModulesMissing = 0;
  for (const c of PREPSPACES_COURSES) {
    for (const m of c.modules) {
      if (m.id === "all") continue;
      if (!Array.isArray(COURSE_INTERVIEW_BANK[c.id]?.[m.id]) || COURSE_INTERVIEW_BANK[c.id][m.id].length === 0) {
        coreModulesMissing++;
      }
    }
  }
  assert("All 216 modules across original 10 courses remain populated", coreModulesMissing === 0);

  const under8 = [];
  const dupOrHighSim = [];
  const expCats = ALL_INTERVIEW_CATEGORIES.filter(
    (c) => !PREPSPACES_COURSES.some((p) => p.id === c.id) && c.id !== "company-specific"
  );
  for (const c of expCats) {
    for (const m of c.modules) {
      if (m.id === "all") continue;
      const qs = EXPANDED_INTERVIEW_BANK[c.id]?.[m.id] || [];
      if (qs.length < 8) under8.push(`${c.id}/${m.id}:${qs.length}`);
      for (let i = 0; i < qs.length; i++) {
        for (let j = i + 1; j < qs.length; j++) {
          if (jaccard(qs[i].question, qs[j].question) >= 0.48) {
            dupOrHighSim.push(`${c.id}/${m.id}(${i},${j})`);
          }
        }
      }
    }
  }
  for (const comp of COMPANY_PROFILES) {
    for (const m of comp.modules) {
      if (m.id === "all") continue;
      const qs = COMPANY_INTERVIEW_BANK[comp.id]?.[m.id] || [];
      if (qs.length < 8) under8.push(`${comp.id}/${m.id}:${qs.length}`);
      for (let i = 0; i < qs.length; i++) {
        for (let j = i + 1; j < qs.length; j++) {
          if (jaccard(qs[i].question, qs[j].question) >= 0.48) {
            dupOrHighSim.push(`${comp.id}/${m.id}(${i},${j})`);
          }
        }
      }
    }
  }
  assert(`Every technical/mode/company module has >= 8 questions (violations: ${under8.length})`, under8.length === 0);
  assert(`Zero near-duplicate questions (>=0.48 Jaccard) within any module (violations: ${dupOrHighSim.length})`, dupOrHighSim.length === 0);

  console.log("\n3. Catalog, Company, Category & Question Discovery Endpoints...");
  {
    const catRes = await app.request("/api/interviews/catalog", { method: "GET" }, mockEnv);
    assert("GET /api/interviews/catalog returns 200", catRes.status === 200);
    const catData = await catRes.json();
    assert("Catalog exposes 82 categories & 30 companies", catData.categories?.length === 82 && catData.companies?.length === 30);

    const compRes = await app.request("/api/interviews/companies", { method: "GET" }, mockEnv);
    assert("GET /api/interviews/companies returns 200", compRes.status === 200);
    const compData = await compRes.json();
    assert("Companies payload contains 30 profiles & disclaimer", compData.companies?.length === 30 && /not affiliated/i.test(compData.disclaimer));

    const singleCatRes = await app.request("/api/interviews/categories/java-programming", { method: "GET" }, mockEnv);
    assert("GET /api/interviews/categories/java-programming returns 200", singleCatRes.status === 200);
    const singleCatData = await singleCatRes.json();
    assert("Category modules match Java spec (9 entries incl. all)", singleCatData.category?.modules?.length === 9);

    const invalidCatRes = await app.request("/api/interviews/categories/non-existent-cat", { method: "GET" }, mockEnv);
    assert("Unknown category returns 404", invalidCatRes.status === 404);

    const qRes = await app.request(
      "/api/interviews/questions?categoryId=react-js&moduleId=react-hooks&difficulty=hard&count=5",
      { method: "GET" },
      mockEnv
    );
    assert("GET /api/interviews/questions filters cleanly (HTTP 200)", qRes.status === 200);
    const qData = await qRes.json();
    const uniqIds = new Set((qData.questions || []).map((q) => q.question));
    assert("Returns 5 unique React Hooks questions", qData.questions?.length === 5 && uniqIds.size === 5);
  }

  console.log("\n4. Role-Specific Round Filtering & Company Sessions...");
  {
    const internRounds = getRoundsForConfig("company-specific", "google", "Intern / Graduate Engineer").map((r) => r.id);
    assert("Google Intern rounds exclude managerial", !internRounds.includes("managerial"));
    const mgrRounds = getRoundsForConfig("company-specific", "flipkart", "Product/Engineering Manager").map((r) => r.id);
    assert("Flipkart Manager rounds include managerial & system-design", mgrRounds.includes("managerial") && mgrRounds.includes("system-design"));

    const createCompRes = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: "test_comp_user",
          categoryId: "company-specific",
          companyId: "razorpay",
          moduleId: "all",
          role: "Backend Developer",
          experienceLevel: "advanced",
          interviewRound: "system-design",
          maxQuestions: 5,
        }),
      },
      mockEnv
    );
    assert("Create company simulation session returns 201", createCompRes.status === 201);
    const compSess = await createCompRes.json();
    assert("Session tracks Razorpay metadata & non-affiliation disclaimer",
      compSess.session?.companyId === "razorpay" &&
      /not affiliated/i.test(compSess.session?.simulationDisclaimer || "") &&
      compSess.session?.experienceLevel === "advanced" &&
      compSess.session?.level === "senior"
    );
    assert("Allocated 7 diverse questions for Razorpay session", compSess.session?.questions?.length === 7);

    // Answer Q1 + End session verify report compatibility
    const startRes = await app.request(`/api/interviews/${compSess.session.id}/start`, { method: "POST" }, mockEnv);
    assert("Company session starts cleanly (200)", startRes.status === 200);
    await advanceMockQuestionElapsed(compSess.session.id, mockEnv, 31000);

    const ansRes = await app.request(
      `/api/interviews/${compSess.session.id}/answers`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: compSess.currentQuestion.id,
          transcript:
            "To guarantee idempotency and avoid race conditions in distributed payment ledgers, we enforce unique idempotency keys inside atomic database transactions alongside double-entry accounting, transactional outbox queues, and backpressure latency budgets.",
          inputMode: "voice",
        }),
      },
      mockEnv
    );
    assert("Submit answer on expanded company session succeeds", ansRes.status === 200);
    const ansData = await ansRes.json();
    assert(
      `Evaluation returns non-offtopic structured rubric scores (${ansData.evaluation?.rating_0_4}/4, ${ansData.evaluation?.score_100}/100)`,
      Number(ansData.evaluation?.rating_0_4) >= 1 &&
        Number(ansData.evaluation?.score_100) >= 25 &&
        ansData.evaluation?.evaluatedBy !== "offtopic-filter"
    );

    const endRes = await app.request(`/api/interviews/${compSess.session.id}/end`, { method: "POST" }, mockEnv);
    assert("End expanded session returns 200 + final report", endRes.status === 200);
    const endData = await endRes.json();
    assert("Report contains standardized overall_score, overall_rating_0_4 and questions[]",
      typeof endData.report?.overall_score === "number" &&
      typeof endData.report?.overall_rating_0_4 === "number" &&
      Array.isArray(endData.report?.questions)
    );
  }

  console.log("\n5. Context-Aware Local Rubric Evaluation across Non-AI Categories...");
  {
    const hrEval = evaluateWithLocalRubric(
      {
        courseId: "hr-interview",
        subtype: "general-role-modes",
        interviewRound: "behavioral",
        question: "Tell me about a time you resolved a team conflict under deadline pressure.",
        expectedPoints: [
          "Describe situation, alignment goal, calm communication action, and measurable result",
        ],
        keywords: ["conflict", "stakeholder", "alignment", "ownership", "deadline"],
      },
      "In a tight production release deadline, two team members disagreed over API schema ownership. I set up a short alignment call, listened to both perspectives with empathy, documented shared acceptance criteria, and drove resolution delivering the milestone on schedule."
    );
    assert(`HR behavioral answer scores appropriately (got ${hrEval.rating_0_4}/4, ${hrEval.score_100}/100, evaluatedBy=${hrEval.evaluatedBy})`,
      hrEval.rating_0_4 >= 2 && hrEval.score_100 >= 50 && hrEval.evaluatedBy !== "offtopic-filter"
    );

    const compatReport = buildFinalReport([
      {
        question: "Legacy compatibility check?",
        transcript: "Legacy report entries without new metadata still format safely.",
        rating: 8,
      },
    ]);
    assert("Legacy 8/10 report entry normalizes cleanly to 80/100 and 3.2/4",
      compatReport.overall_score === 80 && compatReport.overall_rating_0_4 >= 3
    );
  }

  console.log("\n6. Frontend URL Prefill & Offline Fallback Safety...");
  {
    const parsed = parseInterviewPrefillParams("?course=python-programming&module=multithreading-multiprocessing-and-asyncio&experience=expert&difficulty=hard&round=coding");
    assert("Prefill resolves Python category, module, expert experience & hard coding round",
      parsed.courseId === "python-programming" &&
      parsed.experienceLevel === "expert" &&
      parsed.difficulty === "hard" &&
      parsed.interviewRound === "coding"
    );

    const compPrefill = parseInterviewPrefillParams("?company=swiggy&role=Backend+Developer");
    assert("Prefill resolves Swiggy to company-specific + swiggy",
      compPrefill.courseId === "company-specific" && compPrefill.companyId === "swiggy"
    );

    const builtUrl = buildInterviewUrl({ course: "go-golang-programming", difficulty: "expert", round: "technical" });
    assert("buildInterviewUrl encodes expanded query params", builtUrl.includes("course=go-golang-programming") && builtUrl.includes("difficulty=expert"));

    const feOfflineQs = allocateInterviewQuestions({ count: 3, courseId: "rust-programming", moduleId: "ownership-and-borrowing" });
    assert("Offline frontend fallback generates Rust-specific questions (not AI fallback)",
      feOfflineQs.length === 3 && /rust|ownership|borrowing/i.test(feOfflineQs[0].question)
    );
    const rolesForJava = getRolesForConfig("java-programming");
    assert("Java category exposes role options", rolesForJava.includes("Java Developer"));
  }

  console.log(`\nSUMMARY: ${passedTests}/${totalTests} passed, ${failedTests} failed`);
  if (failedTests > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("Test runner crashed:", err);
  process.exit(1);
});
