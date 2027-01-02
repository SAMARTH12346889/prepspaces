/**
 * Zero-cost branded 1200x630 SVG Open Graph / Social Sharing Card generator.
 * Outputs clean lightweight vector cards under public/og/ covering core pages,
 * AI interview hubs, the 9 engineering courses, DSA, concepts, guides, and pricing.
 * (Note: major social platforms prefer PNG/JPG for previews, so keep /og-cover.png
 *  as default fallback while providing course-specific branded cards ready for PNG export.)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../public/og");
fs.mkdirSync(outDir, { recursive: true });

const CARDS = [
  { file: "home.svg", eyebrow: "AI MOCK INTERVIEWS & CS CURRICULUM", title: "PrepSpaces", subtitle: "Practice voice & text AI mock interviews and learn 14 free engineering tracks." },
  { file: "ai-interview.svg", eyebrow: "INTERVIEW PRACTICE", title: "AI Mock Interviews", subtitle: "3-question sprints (up to 8) with 0–100 (0–4) weighted rubric feedback." },
  { file: "companies.svg", eyebrow: "COMPANY TRACKS", title: "Company Interview Prep", subtitle: "Independent practice tracks aligned to public engineering expectations." },
  { file: "programming.svg", eyebrow: "PROGRAMMING TRACKS", title: "Language & Framework Mocks", subtitle: "Java, Python, C++, JS/TS, React, Spring Boot, Node.js, FastAPI & Kotlin." },
  { file: "os.svg", eyebrow: "COURSE · 24 MODULES", title: "Operating Systems", subtitle: "Scheduling, virtual memory, deadlocks, concurrency, IPC & xv6 labs." },
  { file: "networks.svg", eyebrow: "COURSE · 24 MODULES", title: "Computer Networks", subtitle: "OSI/TCP-IP, subnetting, BGP, TCP congestion, QUIC, HTTP/3 & TLS 1.3." },
  { file: "system-design.svg", eyebrow: "COURSE · 24 MODULES", title: "System Design", subtitle: "Sharding, replication, caching, CAP/PACELC, Sagas, Raft & case studies." },
  { file: "backend.svg", eyebrow: "COURSE · 11 MODULES", title: "Backend Engineering", subtitle: "REST/GraphQL/gRPC, SQL isolation, N+1 fixes, auth, caching & tracing." },
  { file: "frontend.svg", eyebrow: "COURSE · 14 MODULES", title: "Frontend Engineering", subtitle: "Semantic HTML, CSS, JS event loop, React, Next.js & Core Web Vitals." },
  { file: "cloud.svg", eyebrow: "COURSE · 13 MODULES", title: "Cloud Computing", subtitle: "VPCs, IAM, IaaS/PaaS/SaaS, storage, CDNs, autoscaling & FinOps." },
  { file: "devops.svg", eyebrow: "COURSE · 12 MODULES", title: "DevOps & SRE", subtitle: "Linux, Git, Docker, Kubernetes, Terraform, CI/CD, GitOps & SLOs." },
  { file: "cybersecurity.svg", eyebrow: "COURSE · 24 MODULES", title: "Cybersecurity", subtitle: "Zero Trust, PKI, OWASP Top 10, IAM, SIEM/SOAR & defensive labs." },
  { file: "machine-learning.svg", eyebrow: "COURSE · 24 MODULES", title: "Machine Learning", subtitle: "Regression, trees, XGBoost, clustering, PCA, SHAP & MLOps pipelines." },
  { file: "dsa.svg", eyebrow: "CONCEPT HUB · 10 GUIDES", title: "DSA & Core CS", subtitle: "Big-O, backtracking, DP, binary search, sorting, graphs, trees & OOP." },
  { file: "concepts.svg", eyebrow: "KNOWLEDGE LIBRARY", title: "Engineering Concepts", subtitle: "121 concise concept references with code, tables, FAQs & primary sources." },
  { file: "guides.svg", eyebrow: "PLAYBOOKS", title: "Interview Prep Guides", subtitle: "Roadmaps, behavioral STAR frameworks, scoring rubrics & fresher guides." },
  { file: "pricing.svg", eyebrow: "PLANS & ACCESS", title: "Basic & Premium Plans", subtitle: "Transparent regional pricing and quotas (online checkout coming soon)." },
];

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

for (const c of CARDS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${esc(c.title)} — PrepSpaces">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111111"/>
      <stop offset="100%" stop-color="#1F1F23"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="none" stroke="#333338" stroke-width="2"/>
  <circle cx="1030" cy="145" r="95" fill="#FF6B2C" fill-opacity="0.14"/>
  <rect x="112" y="130" width="12" height="44" rx="6" fill="#FF6B2C"/>
  <text x="142" y="161" fill="#FAFAFA" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="28" font-weight="800">PrepSpaces</text>
  <text x="112" y="255" fill="#FF6B2C" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="2">${esc(c.eyebrow)}</text>
  <text x="112" y="340" fill="#FFFFFF" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="64" font-weight="800">${esc(c.title)}</text>
  <text x="112" y="408" fill="#D4D4D8" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="28" font-weight="500">${esc(c.subtitle)}</text>
  <text x="112" y="505" fill="#A1A1AA" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="22" font-weight="600">prepspaces.com · Free courses, concept guides &amp; AI mock interviews</text>
</svg>
`;
  fs.writeFileSync(path.join(outDir, c.file), svg, "utf8");
}
console.log(`Generated ${CARDS.length} branded 1200x630 SVG OG cards in public/og/.`);
