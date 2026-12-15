import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const site = process.env.ATLAS_URL || "http://127.0.0.1:8000/";
const folder = process.env.SCREENSHOTS || "test-results/screenshots";
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch();
const errors = [];
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const script of ["bn", "latin"]) {
    for (const id of ["", "w-nilam", "w-dom", "w-chabi"]) {
      for (const width of [1440, 1024, 390]) {
        const name = script + "-" + (id || "atlas") + "-" + width;
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 960,
        });
        await page.goto(site + script + "/" + (id ? "word/" + id + "/" : ""), {
          waitUntil: "networkidle",
        });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: folder + "/" + name + ".png",
          fullPage: true,
        });
        const stats = await page.evaluate(() => {
          const offenders = Array.from(
            document.querySelectorAll(
              ".wall-word,.map-label,.era a,.way-card,.entry-intro,.sticky-bottom,.t-bn-headword,.t-ph-headword",
            ),
          )
            .filter(
              (el) =>
                el.getBoundingClientRect().right > innerWidth + 1 &&
                !el.closest(".way-grid"),
            )
            .map((el) => el.textContent.slice(0, 45));
          return [
            document.documentElement.scrollWidth,
            document.documentElement.scrollHeight,
            offenders,
          ];
        });
        console.log(name, ...stats);
        if (stats[0] > width || stats[2].length) errors.push([name, stats]);
      }
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
