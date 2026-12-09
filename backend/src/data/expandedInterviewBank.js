/**
 * Aggregated Expanded Interview Question Bank
 * Combines 60 additional technical categories, 11 general/role interview modes,
 * and 30 company-specific practice simulation profiles without altering the original
 * 10 PrepSpaces course question banks in courseInterviewBank.js.
 */

import { PROG_JAVA_PYTHON_BANK } from "./banks/prog_java_python.js";
import { PROG_C_CPP_BANK } from "./banks/prog_c_cpp.js";
import { PROG_CSHARP_JS_BANK } from "./banks/prog_csharp_js.js";
import { PROG_TS_GO_BANK } from "./banks/prog_ts_go.js";
import { PROG_RUST_R_BANK } from "./banks/prog_rust_r.js";
import { PROG_PHP_RUBY_BANK } from "./banks/prog_php_ruby.js";
import { PROG_KOTLIN_SWIFT_BANK } from "./banks/prog_kotlin_swift.js";

import { FE_REACT_ANGULAR_BANK } from "./banks/fe_react_angular.js";
import { FE_VUE_NEXT_BANK } from "./banks/fe_vue_next.js";
import { FE_HTML_SVELTE_A11Y_BANK } from "./banks/fe_html_svelte_a11y.js";

import { BE_NODE_SPRING_DJANGO_BANK } from "./banks/be_node_spring_django.js";
import { BE_FASTAPI_DOTNET_LARAVEL_BANK } from "./banks/be_fastapi_dotnet_laravel.js";
import { BE_RAILS_REST_BANK } from "./banks/be_rails_rest.js";
import { BE_GQL_MS_BANK } from "./banks/be_gql_ms.js";
import { BE_MICROSERVICES_BANK } from "./banks/be_microservices.js";

import { DB_SQL_BANK } from "./banks/db_sql.js";
import { DB_PG_MYSQL_BANK } from "./banks/db_pg_mysql.js";
import { DB_MONGO_REDIS_BANK } from "./banks/db_mongo_redis.js";
import { DB_DBA_BANK } from "./banks/db_dba.js";

import { QA_MANUAL_SEL_PW_BANK } from "./banks/qa_manual_sel_pw.js";
import { QA_CY_API_PERF_BANK } from "./banks/qa_cy_api_perf.js";
import { MOBILE_ALL_BANK } from "./banks/mobile_all.js";

import { SPEC_DSA_CP_BANK } from "./banks/spec_dsa_cp.js";
import { SPEC_LINUX_GIT_BANK } from "./banks/spec_linux_git.js";
import { SPEC_K8S_DOCKER_BANK } from "./banks/spec_k8s_docker.js";
import { SPEC_TF_CICD_MLOPS_BANK } from "./banks/spec_tf_cicd_mlops.js";
import { SPEC_CV_NLP_BANK } from "./banks/spec_cv_nlp.js";
import { SPEC_DA_BI_BANK } from "./banks/spec_da_bi.js";

import { MODES_HR_BEHAV_BANK } from "./banks/modes_hr_behav.js";
import { MODES_FRESH_EXP_BANK } from "./banks/modes_fresh_exp.js";
import { MODES_RESUME_PROJ_INTERN_BANK } from "./banks/modes_resume_proj_intern.js";
import { MODES_MGR_LEAD_COMM_APT_BANK } from "./banks/modes_mgr_lead_comm_apt.js";

import { COMP_GOOGLE_AMAZON_BANK } from "./banks/comp_google_amazon.js";
import { COMP_MICROSOFT_META_BANK } from "./banks/comp_microsoft_meta.js";
import { COMP_APPLE_NETFLIX_BANK } from "./banks/comp_apple_netflix.js";
import { COMP_NVIDIA_ADOBE_BANK } from "./banks/comp_nvidia_adobe.js";
import { COMP_ORACLE_SALESFORCE_BANK } from "./banks/comp_oracle_salesforce.js";
import { COMP_IBM_UBER_BANK } from "./banks/comp_ibm_uber.js";
import { COMP_ATLASSIAN_CISCO_BANK } from "./banks/comp_atlassian_cisco.js";
import { COMP_INTEL_TCS_BANK } from "./banks/comp_intel_tcs.js";
import { COMP_INFOSYS_WIPRO_BANK } from "./banks/comp_infosys_wipro.js";
import { COMP_HCL_TECHM_BANK } from "./banks/comp_hcl_techm.js";
import { COMP_COGNIZANT_ACCENTURE_BANK } from "./banks/comp_cognizant_accenture.js";
import { COMP_CAPGEMINI_DELOITTE_BANK } from "./banks/comp_capgemini_deloitte.js";
import { COMP_ZOHO_FLIPKART_BANK } from "./banks/comp_zoho_flipkart.js";
import { COMP_RAZORPAY_PHONEPE_BANK } from "./banks/comp_razorpay_phonepe.js";
import { COMP_SWIGGY_CRED_BANK } from "./banks/comp_swiggy_cred.js";

function mergeBankMaps(sources) {
  const merged = {};
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const [topKey, moduleMap] of Object.entries(source)) {
      if (!merged[topKey]) merged[topKey] = {};
      if (!moduleMap || typeof moduleMap !== "object") continue;
      for (const [modId, list] of Object.entries(moduleMap)) {
        if (!Array.isArray(list)) continue;
        if (!merged[topKey][modId]) {
          merged[topKey][modId] = [...list];
        } else {
          const seenIds = new Set(merged[topKey][modId].map((q) => q.id || q.question));
          for (const item of list) {
            const key = item.id || item.question;
            if (!seenIds.has(key)) {
              seenIds.add(key);
              merged[topKey][modId].push(item);
            }
          }
        }
      }
    }
  }
  return merged;
}

export const EXPANDED_INTERVIEW_BANK = mergeBankMaps([
  PROG_JAVA_PYTHON_BANK,
  PROG_C_CPP_BANK,
  PROG_CSHARP_JS_BANK,
  PROG_TS_GO_BANK,
  PROG_RUST_R_BANK,
  PROG_PHP_RUBY_BANK,
  PROG_KOTLIN_SWIFT_BANK,
  FE_REACT_ANGULAR_BANK,
  FE_VUE_NEXT_BANK,
  FE_HTML_SVELTE_A11Y_BANK,
  BE_NODE_SPRING_DJANGO_BANK,
  BE_FASTAPI_DOTNET_LARAVEL_BANK,
  BE_RAILS_REST_BANK,
  BE_GQL_MS_BANK,
  BE_MICROSERVICES_BANK,
  DB_SQL_BANK,
  DB_PG_MYSQL_BANK,
  DB_MONGO_REDIS_BANK,
  DB_DBA_BANK,
  QA_MANUAL_SEL_PW_BANK,
  QA_CY_API_PERF_BANK,
  MOBILE_ALL_BANK,
  SPEC_DSA_CP_BANK,
  SPEC_LINUX_GIT_BANK,
  SPEC_K8S_DOCKER_BANK,
  SPEC_TF_CICD_MLOPS_BANK,
  SPEC_CV_NLP_BANK,
  SPEC_DA_BI_BANK,
  MODES_HR_BEHAV_BANK,
  MODES_FRESH_EXP_BANK,
  MODES_RESUME_PROJ_INTERN_BANK,
  MODES_MGR_LEAD_COMM_APT_BANK,
]);

export const COMPANY_INTERVIEW_BANK = mergeBankMaps([
  COMP_GOOGLE_AMAZON_BANK,
  COMP_MICROSOFT_META_BANK,
  COMP_APPLE_NETFLIX_BANK,
  COMP_NVIDIA_ADOBE_BANK,
  COMP_ORACLE_SALESFORCE_BANK,
  COMP_IBM_UBER_BANK,
  COMP_ATLASSIAN_CISCO_BANK,
  COMP_INTEL_TCS_BANK,
  COMP_INFOSYS_WIPRO_BANK,
  COMP_HCL_TECHM_BANK,
  COMP_COGNIZANT_ACCENTURE_BANK,
  COMP_CAPGEMINI_DELOITTE_BANK,
  COMP_ZOHO_FLIPKART_BANK,
  COMP_RAZORPAY_PHONEPE_BANK,
  COMP_SWIGGY_CRED_BANK,
]);

export function getModuleBankList(categoryId, moduleId = "all", companyId = null) {
  const normalizedCat = String(categoryId || "").toLowerCase();
  const useCompany =
    normalizedCat === "company-specific" ||
    Boolean(companyId) ||
    normalizedCat.startsWith("company-");

  const sourceMap = useCompany
    ? COMPANY_INTERVIEW_BANK[String(companyId || normalizedCat.replace(/^company-/, "")).toLowerCase()]
    : EXPANDED_INTERVIEW_BANK[categoryId];

  if (!sourceMap) return [];
  if (!moduleId || moduleId === "all") {
    return Object.values(sourceMap).flat();
  }
  return Array.isArray(sourceMap[moduleId]) ? sourceMap[moduleId] : [];
}

export function getExpandedBankStats() {
  const domainCategories = Object.keys(EXPANDED_INTERVIEW_BANK).length;
  let domainModules = 0;
  let domainQuestions = 0;
  for (const mods of Object.values(EXPANDED_INTERVIEW_BANK)) {
    domainModules += Object.keys(mods).length;
    for (const qs of Object.values(mods)) domainQuestions += qs.length;
  }

  const companies = Object.keys(COMPANY_INTERVIEW_BANK).length;
  let companyModules = 0;
  let companyQuestions = 0;
  for (const mods of Object.values(COMPANY_INTERVIEW_BANK)) {
    companyModules += Object.keys(mods).length;
    for (const qs of Object.values(mods)) companyQuestions += qs.length;
  }

  return {
    domainCategories,
    domainModules,
    domainQuestions,
    companies,
    companyModules,
    companyQuestions,
    totalExpandedQuestions: domainQuestions + companyQuestions,
  };
}
