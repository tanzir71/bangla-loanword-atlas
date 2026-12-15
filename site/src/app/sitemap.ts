import type { MetadataRoute } from "next";
import { entries, themes, updated } from "../lib/bank";
import { sisters, cousinNodes } from "../lib/family-data";
import { families } from "../lib/types";
import { origin, pathFor, slug } from "../lib/paths";
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "a-z/",
    "sources/",
    "family/",
    ...sisters.map((s) => "family/" + s.id + "/"),
    ...cousinNodes.map((n) => "family/cousins/" + n.id + "/"),
    ...families.map((f) => "language/" + f + "/"),
    ...themes.map((t) => "theme/" + slug(t.name) + "/"),
    ...entries.map((e) => "word/" + e.id + "/"),
  ];
  return pages.flatMap((path) =>
    (["bn", "latin"] as const).map((script) => ({
      url: origin + pathFor(script, path),
      lastModified: updated,
    })),
  );
}
