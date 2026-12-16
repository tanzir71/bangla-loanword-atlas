import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { resolve, sep, extname } from "node:path";
import assert from "node:assert/strict";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const folder = "test-results/family";
mkdirSync(folder, { recursive: true });
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".json": "application/json",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const file = resolve(
    "out",
    path.slice(base.length + 1) + (path.endsWith("/") ? "index.html" : ""),
  );
  if (
    !path.startsWith(base + "/") ||
    !file.startsWith(resolve("out") + sep) ||
    !existsSync(file)
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    types[extname(file)] ?? "application/octet-stream",
  );
  res.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = "http://127.0.0.1:" + server.address().port,
  site = process.env.ATLAS_URL || origin + base + "/";
const browser = await chromium.launch(),
  errors = [];
const ctx = await browser.newContext({
  reducedMotion: "reduce",
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + " " + r.url());
});
page.setDefaultTimeout(7000);
async function open(path, width) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
  await page.goto(site + path);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  });
  if (width >= 768 && (await page.locator(".masonry").count()))
    await page.waitForFunction(
      () => document.querySelector(".masonry").style.height,
    );
}
function inspect() {
  const problems = [];
  if (document.documentElement.scrollWidth > innerWidth)
    problems.push("page overflow");
  for (const el of document.querySelectorAll("body *")) {
    if (
      !(el instanceof HTMLElement) ||
      !el.clientWidth ||
      !el.textContent.trim()
    )
      continue;
    // The carousel and search popup are intentional scroll containers. All their children are checked.
    if (
      el.scrollWidth > el.clientWidth &&
      !["auto", "scroll"].includes(getComputedStyle(el).overflowX)
    )
      problems.push(
        el.tagName +
          "." +
          el.className +
          " " +
          el.scrollWidth +
          ">" +
          el.clientWidth +
          " " +
          el.textContent.trim().slice(0, 25),
      );
    const card = el.closest(
      ".family-box,.accordion-row,.list-rows,.profile-sheet",
    );
    if (!card || !el.getClientRects().length) continue;
    const rect = card.getBoundingClientRect(),
      css = getComputedStyle(card);
    const left = rect.left + parseFloat(css.paddingLeft),
      right = rect.right - parseFloat(css.paddingRight);
    for (const child of el.childNodes) {
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim())
        continue;
      const range = document.createRange();
      range.selectNodeContents(child);
      for (const r of range.getClientRects())
        if (r.width && (r.right > right + 1 || r.left < left - 1))
          problems.push("outside card " + child.textContent.slice(0, 32));
    }
  }
  function intersections(list) {
    const rects = Array.from(list, (e) => e.getBoundingClientRect()).filter(
      (r) => r.width,
    );
    for (let i = 0; i < rects.length; i++)
      for (const b of rects.slice(i + 1)) {
        const a = rects[i];
        if (
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.1 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.1
        )
          problems.push("overlapping boxes " + JSON.stringify([a, b]));
      }
  }
  for (const row of document.querySelectorAll(".cheat-table [role=row]"))
    intersections(row.children);
  intersections(document.querySelectorAll(".masonry>.accordion-row"));
  intersections(document.querySelectorAll(".nav-desktop> *"));
  return [...new Set(problems)];
}
const paths = [
  "",
  "assamese/",
  "sylheti/",
  "cousins/shan/",
  "rajbongshi/",
  "maithili/",
  "odia/",
  "chatgaiya/",
  "cousins/rohingya/",
  "cousins/kokborok/",
];
try {
  for (const edition of ["bn", "latin"]) {
    for (const path of paths) {
      for (const width of [1440, 1024, 768, 390]) {
        const url = edition + "/family/" + path;
        await open(url, width);
        const menu = page.locator(
          width < 768 ? ".mobile-links" : ".nav-desktop .sections",
        );
        assert.deepEqual(await menu.locator("a").allTextContents(), [
          "Atlas",
          "Family",
          "Index",
          "Sources",
        ]);
        const active = menu.locator('a[aria-current="page"]');
        assert.equal(await active.textContent(), "Family");
        assert.equal(
          await active.evaluate((a) => a.href),
          site + edition + "/family/",
        );
        const name =
          edition +
          "-" +
          (path.split("/").filter(Boolean).at(-1) || "hub") +
          "-" +
          width;
        const issues = await page.evaluate(inspect);
        if (issues.length) errors.push([name, issues.slice(0, 8)]);
        if (
          [
            "",
            "assamese/",
            "cousins/shan/",
            "chatgaiya/",
            "cousins/rohingya/",
          ].includes(path)
        )
          await page.screenshot({
            path: folder + "/" + name + ".png",
            fullPage: true,
            animations: "disabled",
          });
        if (path === "chatgaiya/" || path === "cousins/rohingya/") {
          const comparison = page.locator(".comparison");
          assert.equal(
            await comparison.locator(".regional tbody tr").count(),
            3,
          );
          assert.equal(await comparison.locator(".number-label").count(), 10);
          assert.match(await comparison.innerText(), /kuyir/);
          assert.ok((await comparison.locator("a.citation").count()) >= 6);
          await page.locator('.family-header a[href^="#comparison"]').click();
          assert.equal(
            new URL(page.url()).hash,
            "#" + (await comparison.getAttribute("id")),
          );
          assert.ok(
            (await comparison
              .locator("a.t-en-label")
              .evaluate((a) => a.href)) ===
              site +
                edition +
                "/family/" +
                (path === "chatgaiya/" ? "cousins/rohingya/" : "chatgaiya/"),
          );
        }
        if (!path) {
          assert.equal(await page.locator(".sister-card").count(), 6);
          assert.equal(await page.locator(".net-dot:visible").count(), 47);
          assert.equal(await page.locator(".list-rows button").count(), 47);
          if (width >= 768)
            assert.equal(
              await page
                .locator(".sister-card")
                .evaluateAll(
                  (els) => new Set(els.map((e) => e.offsetHeight)).size,
                ),
              1,
            );
        }
        if (width === 390 && (await page.locator(".learn-tabs").count())) {
          for (const tab of ["Read", "Grammar", "Words"]) {
            await page
              .locator(".learn-tabs")
              .getByText(tab, { exact: true })
              .click();
            if (await page.locator(".vocab button:visible").count())
              await page.locator(".vocab button").click();
            const issues = await page.evaluate(inspect);
            if (issues.length) errors.push([name, tab, issues.slice(0, 6)]);
          }
        }
        if (edition === "latin")
          assert.equal(
            await page
              .locator('.cheat-row [role="cell"]:nth-child(2) [lang="bn"]')
              .count(),
            0,
          );
      }
      console.log("Checked", edition + "/family/" + path);
    }
  }
  for (const [route, width] of [
    ["bn/family/", 1440],
    ["bn/family/?select=shan", 390],
    ["bn/family/assamese/", 1440],
    ["latin/family/sylheti/", 390],
    ["bn/family/cousins/shan/", 1440],
    ["bn/family/chatgaiya/", 390],
    ["latin/family/cousins/rohingya/", 1440],
  ]) {
    await open(route, width);
    const { violations } = await new AxeBuilder({ page }).analyze();
    for (const v of violations)
      if (["critical", "serious"].includes(v.impact))
        errors.push([
          route,
          v.id,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]);
  }
  await open("bn/family/", 1440);
  await page.getByRole("button", { name: "Try Shan", exact: false }).click();
  await page.waitForSelector(".profile-panel");
  assert.match(page.url(), /select=shan/);
  assert.equal(await page.locator(".path-steps li").count(), 4);
  assert.equal(await page.locator(".draw-path").count(), 3);
  await page.getByText("Copy a link to this path").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    site + "bn/family/?select=shan",
  );
  await page.keyboard.press("Escape");
  await page.waitForSelector(".network-intro");
  await page.locator(".explorer-toolbar button").nth(2).click();
  assert.equal(await page.locator(".net-dot").count(), 47);
  assert.equal(
    await page
      .locator('[data-node="assamese"] circle')
      .nth(1)
      .getAttribute("opacity"),
    "0.2",
  );
  await page.locator(".explorer-toolbar button").first().click();
  await page.locator('[data-select="sylheti"]').press("Enter");
  await page.waitForSelector(".profile-panel");
  assert.match(await page.locator(".profile-panel").innerText(), /Persian/);
  await page.keyboard.press("Escape");
  await page.getByPlaceholder("Find a language").fill("Chittagonian");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".profile-panel");
  assert.match(page.url(), /select=chatgaiya/);
  await page.keyboard.press("Escape");
  await page.locator('[data-select="rohingya"]').press("Enter");
  await page.waitForSelector(".profile-panel");
  assert.equal(await page.locator(".draw-path").count(), 2);
  assert.match(await page.locator(".path-steps").innerText(), /Chatgaiya/);
  await page.keyboard.press("Escape");
  await page.getByPlaceholder("Find a language").fill("Kokborok");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".profile-panel");
  assert.match(page.url(), /select=kokborok/);
  await open("bn/family/?select=shan", 390);
  await page.waitForSelector(".profile-sheet");
  const handle = await page.locator(".sheet-handle").boundingBox();
  await page.mouse.move(180, handle.y + 10);
  await page.mouse.down();
  await page.mouse.move(180, handle.y - 110, { steps: 10 });
  await page.mouse.up();
  await page.waitForSelector(".profile-sheet .path-steps");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.locator(".list-rows button:visible").first().click();
  await page.waitForSelector(".profile-sheet");
  await open("bn/family/assamese/", 1440);
  await page.getByText("Copy as text").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /Assamese for Bangla speakers/);
  assert.match(copied, /https:\/\/www.omniglot.com/);
  await page.emulateMedia({ media: "print" });
  assert.equal(
    await page.locator("footer:visible,.nav-desktop:visible").count(),
    0,
  );
  assert.equal(
    await page
      .locator(".masonry")
      .evaluate((el) => getComputedStyle(el).columnCount),
    "2",
  );
  await page.pdf({
    path: folder + "/assamese.pdf",
    format: "A4",
    printBackground: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    paths.length * 8 +
      " responsive layouts, mobile tabs, navigation, graph, clipboard, bottom sheet and print passed",
  );
} finally {
  if (errors.length) console.error(JSON.stringify(errors.slice(0, 12)));
  await browser.close();
  server.close();
}
