import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
const js = readFileSync("scripts/edition.js", "utf8");
function choose(path: string, cookie = "") {
  const location = {
    href: "https://example.org/atlas" + path,
    replace(href: string) {
      this.href = href;
    },
  };
  const document = { currentScript: { dataset: { base: "/atlas" } }, cookie };
  runInNewContext(js, { document, location, URL });
  return {
    url: location.href.slice("https://example.org/atlas".length),
    cookie: document.cookie,
  };
}
it("falls back to Bangla without country information", () =>
  expect(choose("/").url).toBe("/"));
it("applies saved choices on unprefixed links", () => {
  expect(choose("/word/w-nilam/", "script=latin").url).toBe(
    "/latin/word/w-nilam/",
  );
  expect(choose("/", "script=bn").url).toBe("/");
  expect(choose("/bn/", "script=latin").url).toBe("/bn/");
});
it("remembers a shared edition without losing filters or anchors", () => {
  const result = choose("/bn/?kind=phrases&script=latin#words", "script=bn");
  expect(result.url).toBe("/latin/?kind=phrases#words");
  expect(result.cookie).toContain(
    "script=latin; Path=/atlas/; Max-Age=31536000; SameSite=Lax",
  );
  expect(choose("/latin/?script=bn").url).toBe("/bn/");
});
