import { chromium } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";

const site = process.env.ATLAS_URL || "http://127.0.0.1:8000/";
const browser = await chromium.launch();
const failures = [];
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push([response.status(), response.url()]);
  });
  async function audit(path, width, isStory = false) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto(site + path);
    assert.ok(response.ok(), path);
    await page
      .locator(isStory ? "#storybook-root > *" : "main h1")
      .first()
      .waitFor({ timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    const report = await new AxeBuilder({ page }).analyze();
    const issues = report.violations.filter((r) =>
      ["serious", "critical"].includes(r.impact),
    );
    console.log(path, width, issues.length + " serious or critical issues");
    for (const issue of issues)
      failures.push([
        path,
        issue.id,
        issue.nodes.length,
        issue.nodes[0].html.slice(0, 160),
        issue.nodes[0].failureSummary,
      ]);
  }
  for (const path of [
    "",
    "bn/word/w-nilam/",
    "bn/word/w-dom/",
    "latin/",
    "latin/word/w-nilam/",
    "latin/word/w-dom/",
  ]) {
    await audit(path, 1440);
    await audit(path, 390);
  }
  if (process.argv.includes("--storybook")) {
    const res = await context.request.get(site + "storybook/index.json");
    const { entries } = await res.json();
    for (const { id, title, name } of Object.values(entries)) {
      if (
        title === "UI/Library" ||
        (title === "UI/ArrivalMap" && name === "Atlas") ||
        title === "UI/Script switch"
      )
        await audit(
          "storybook/iframe.html?id=" + id + "&viewMode=story",
          /mobile|bottom-bar/.test(id) ? 390 : 1440,
          true,
        );
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
