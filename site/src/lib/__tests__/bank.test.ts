import { it, expect } from "vitest";
import {
  total,
  words,
  phrases,
  entries,
  groups,
  viaPersian,
  languagesOnTheWay,
  tierCounts,
  coverage,
  themes,
  index,
  prevNextInTheme,
  nextInFamily,
  phraseFamily,
  themeMix,
} from "../bank";
import { families } from "../types";
import { stories, validateStory, validateText } from "../content";
import { wordForm, renderInline } from "../script";

it("matches the published totals", () => {
  expect([
    total,
    words.length,
    phrases.length,
    languagesOnTheWay,
    entries.filter((x) => x.sing).length,
  ]).toEqual([371, 286, 85, 21, 109]);
  expect(
    families.map((f) => [
      groups[f].length,
      ...["word", "phrase"].map(
        (k) => groups[f].filter((x) => x.kind === k).length,
      ),
    ]),
  ).toEqual([
    [159, 115, 44],
    [125, 97, 28],
    [28, 27, 1],
    [23, 16, 7],
    [6, 5, 1],
    [5, 4, 1],
    [25, 22, 3],
  ]);
  expect(
    [entries, groups.arabic, groups.turkic].map(
      (items) => items.filter(viaPersian).length,
    ),
  ).toEqual([133, 120, 5]);
  expect(tierCounts).toEqual({
    pick: 44,
    hook: 65,
    line: 183,
    spent: 14,
    avoid: 65,
  });
  expect(coverage.map((s) => s.count)).toEqual([314, 4, 53]);
  expect(themes).toHaveLength(17);
  expect(
    [themes[0], themes.at(-1)!].map((t) => [t.name, t.items.length]),
  ).toEqual([
    ["Handle with care", 41],
    ["Water and ships", 12],
  ]);
  for (const theme of themes)
    expect(
      Object.values(themeMix(theme.items)).reduce((a, b) => a + b, 0),
    ).toBe(theme.items.length);
});
it("keeps bank spellings and neighbours", () => {
  const e = index.get("w-nilam")!;
  expect(wordForm(e, "latin")).toBe("nilam");
  expect(renderInline("[[চাবি|chabi]] from chave", "latin")).toBe(
    "chabi from chave",
  );
  expect(phraseFamily(index.get("w-dom")!)).toHaveLength(10);
  expect(prevNextInTheme(e).map((n) => n.bn)).toEqual(["হিসাব মেলে না", "ওজন"]);
  expect(nextInFamily(e)?.bn).toBe("জানালা");
});
it("rejects broken story references and unmarked Bangla", () => {
  const story = stories.get("w-dom")!;
  expect(() =>
    validateStory({ ...story, sources: story.sources.slice(1) }),
  ).toThrow(/Unknown source/);
  expect(() =>
    validateStory({ ...story, related: { nearby: ["missing"] } }),
  ).toThrow(/related/);
  expect(() => validateText("দম")).toThrow();
  expect(() => validateText("[[দম|dum]]")).toThrow();
});
