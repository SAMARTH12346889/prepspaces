import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildSiteManifest, PROJECT_ROOT } from "./lib/routeManifest.mjs";

export function writeGeneratedManifest(manifest = buildSiteManifest()) {
  const output = {
    counts: manifest.counts,
    tracks: manifest.tracks.map(
      ({ id, title, route, tagline, featuredRoutes, moduleCount }) => ({
        id,
        title,
        route,
        tagline,
        featuredRoutes,
        moduleCount,
      })
    ),
    aliases: Object.fromEntries([...manifest.seoAliasMap.entries()].sort()),
    indexablePaths: manifest.canonicalIndexableRoutes.map((r) => r.path),
    noindexPaths: manifest.noindexRoutes.map((r) => r.path),
  };

  const outPath = path.join(PROJECT_ROOT, "src/data/generatedManifest.json");
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n", "utf8");
  return { outPath, manifest };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const { manifest } = writeGeneratedManifest();
  console.log("Generated src/data/generatedManifest.json:");
  console.log("  Counts:", JSON.stringify(manifest.counts));
  console.log("  Redirects:", JSON.stringify(manifest.redirectStats));
  console.log("  Track counts:");
  for (const t of manifest.tracks) {
    console.log(`    - ${t.id}: ${t.route} (${t.moduleCount} modules)`);
  }
  const uniqueDates = new Set(manifest.sitemapEntries.map((u) => u.lastmod));
  console.log("  Distinct git lastmod dates in sitemap:", [...uniqueDates].sort().slice(-8));
}
