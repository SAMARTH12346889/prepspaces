/**
 * Per-category lazy loaders for full Concept Detail articles.
 * Each ConceptDetail route downloads ONLY its matching category chunk (~45-68 KB raw)
 * instead of the monolithic 390 KB conceptsIndex bundle.
 */
const CATEGORY_LOADERS = {
  java: () => import("./concepts/conceptsJavaOs.js").then((m) => m.CONCEPTS_JAVA_OS),
  os: () => import("./concepts/conceptsJavaOs.js").then((m) => m.CONCEPTS_JAVA_OS),
  networks: () => import("./concepts/conceptsNetSec.js").then((m) => m.CONCEPTS_NET_SEC),
  cybersecurity: () => import("./concepts/conceptsNetSec.js").then((m) => m.CONCEPTS_NET_SEC),
  ai: () => import("./concepts/conceptsAiCloud.js").then((m) => m.CONCEPTS_AI_CLOUD),
  cloud: () => import("./concepts/conceptsAiCloud.js").then((m) => m.CONCEPTS_AI_CLOUD),
  devops: () => import("./concepts/conceptsDevopsSysDesign.js").then((m) => m.CONCEPTS_DEVOPS_SYSDESIGN),
  "system-design": () => import("./concepts/conceptsDevopsSysDesign.js").then((m) => m.CONCEPTS_DEVOPS_SYSDESIGN),
  frontend: () => import("./concepts/conceptsFrontend.js").then((m) => m.CONCEPTS_FRONTEND),
  backend: () => import("./concepts/conceptsBackendData.js").then((m) => m.CONCEPTS_BACKEND_DATA),
  "data-engineering": () => import("./concepts/conceptsBackendData.js").then((m) => m.CONCEPTS_BACKEND_DATA),
  "machine-learning": () => import("./concepts/conceptsMlBlockchain.js").then((m) => m.CONCEPTS_ML_BLOCKCHAIN),
  blockchain: () => import("./concepts/conceptsMlBlockchain.js").then((m) => m.CONCEPTS_ML_BLOCKCHAIN),
  "data-analytics": () => import("./concepts/conceptsDataScienceAnalytics.js").then((m) => m.CONCEPTS_DATA_SCIENCE_ANALYTICS),
  "data-science": () => import("./concepts/conceptsDataScienceAnalytics.js").then((m) => m.CONCEPTS_DATA_SCIENCE_ANALYTICS),
  dsa: () => import("./concepts/conceptsDsa.js").then((m) => m.CONCEPTS_DSA),
};

const resolvedCache = new Map();

export async function loadFullConcept(categoryId, slug) {
  const key = `${categoryId}/${slug}`;
  if (resolvedCache.has(key)) return resolvedCache.get(key);
  const loader = CATEGORY_LOADERS[categoryId];
  if (!loader) return null;
  const list = await loader();
  const found = (list || []).find((c) => c.category === categoryId && c.slug === slug) || null;
  if (found) {
    const full = { ...found, route: `/concepts/${found.category}/${found.slug}` };
    resolvedCache.set(key, full);
    return full;
  }
  return null;
}
