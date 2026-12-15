import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const root = "https://atlas.test";
const errors = new Set(),
  visited = new Set();
const files = readdirSync("out", { recursive: true }).filter(
  (file) => file.endsWith(".html") && !file.startsWith("storybook" + sep),
);
for (const file of files) {
  const html = readFileSync(join("out", file), "utf8");
  for (const [, attr, href] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const url = new URL(
      href.replaceAll("&amp;", "&"),
      root + base + "/" + file.split(sep).join("/"),
    );
    if (url.origin !== root || visited.has(url.pathname + url.hash)) continue;
    visited.add(url.pathname + url.hash);
    const target = join(
      "out",
      decodeURIComponent(url.pathname.slice(base.length)),
      url.pathname.endsWith("/") ? "index.html" : "",
    );
    if (!url.pathname.startsWith(base + "/") || !existsSync(target)) {
      errors.add(file + " → " + href);
      continue;
    }
    if (
      url.hash &&
      attr === "href" &&
      !readFileSync(target, "utf8").includes('id="' + url.hash.slice(1) + '"')
    )
      errors.add(file + " → " + href);
  }
}
console.log(
  files.length + " HTML files, " + visited.size + " distinct local targets",
);
if (errors.size) {
  console.error([...errors].slice(0, 20));
  process.exitCode = 1;
}
