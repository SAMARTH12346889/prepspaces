import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONCEPT_CATEGORIES,
  ALL_CONCEPTS,
} from "../src/data/conceptsIndex.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const CONCEPT_META_LIST = ALL_CONCEPTS.map((c) => ({
  slug: c.slug,
  category: c.category,
  route: c.route,
  subcategory: c.subcategory,
  difficulty: c.difficulty,
  readTime: c.readTime,
  publishedAt: c.publishedAt,
  updatedAt: c.updatedAt,
  title: c.title,
  metaTitle: c.metaTitle,
  description: c.description,
  directAnswer: c.directAnswer,
  relatedConcepts: c.relatedConcepts || [],
  relatedCourse: c.relatedCourse,
  relatedModules: c.relatedModules || [],
  relatedGuides: c.relatedGuides || [],
  practiceAction: c.practiceAction,
}));

const CONCEPT_LIST_META = ALL_CONCEPTS.map((c) => ({
  category: c.category,
  route: c.route,
  title: c.title,
  description: c.description,
  directAnswer: c.directAnswer,
  subcategory: c.subcategory,
  difficulty: c.difficulty,
  readTime: c.readTime,
}));

const conceptsMetaContent = `/**
 * Lightweight metadata-only Concept Knowledge Library index (generated from conceptsIndex.js).
 * Contains zero full article bodies, code examples, or FAQ arrays so hubs, navigation,
 * guides, and SeoManager avoid downloading the full concept bundle.
 */
export const CONCEPT_CATEGORIES = ${JSON.stringify(CONCEPT_CATEGORIES)};

export const ALL_CONCEPTS = ${JSON.stringify(CONCEPT_META_LIST)};

export function getConceptCategory(categoryId) {
  return CONCEPT_CATEGORIES.find((c) => c.id === categoryId) || null;
}

export function getConceptsByCategory(categoryId) {
  return ALL_CONCEPTS.filter((c) => c.category === categoryId);
}

export function getConceptMetaByPath(categoryId, slug) {
  return ALL_CONCEPTS.find((c) => c.category === categoryId && c.slug === slug) || null;
}

export function getConceptByPath(categoryId, slug) {
  return getConceptMetaByPath(categoryId, slug);
}

export function resolveRelatedConcepts(concept) {
  if (!concept || !Array.isArray(concept.relatedConcepts)) return [];
  return concept.relatedConcepts
    .map((key) => {
      if (typeof key !== "string") return null;
      if (key.includes("/")) {
        const [cat, sl] = key.split("/");
        return ALL_CONCEPTS.find((c) => c.category === cat && c.slug === sl);
      }
      return (
        ALL_CONCEPTS.find((c) => c.category === concept.category && c.slug === key) ||
        ALL_CONCEPTS.find((c) => c.slug === key)
      );
    })
    .filter(Boolean);
}
`;

const conceptsListMetaContent = `/**
 * Compact hub-listing metadata for ConceptsHub (generated from conceptsIndex.js).
 */
export const CONCEPT_CATEGORIES = ${JSON.stringify(CONCEPT_CATEGORIES)};

export const ALL_CONCEPTS = ${JSON.stringify(CONCEPT_LIST_META)};

export const CONCEPT_LIST_META = ALL_CONCEPTS;
`;

fs.writeFileSync(path.join(rootDir, "src/data/conceptsMeta.js"), conceptsMetaContent, "utf8");
fs.writeFileSync(path.join(rootDir, "src/data/conceptsListMeta.js"), conceptsListMetaContent, "utf8");
console.log(
  `Synced conceptsMeta.js and conceptsListMeta.js (${CONCEPT_CATEGORIES.length} categories, ${ALL_CONCEPTS.length} concepts).`
);
