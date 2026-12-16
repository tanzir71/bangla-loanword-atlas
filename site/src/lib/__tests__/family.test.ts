import { it, expect } from "vitest";
import {
  graph,
  sisters,
  profile,
  cousinNodes,
  matchesLanguage,
  sources,
} from "../family-data";
import { buildGraph, degrees } from "../family";
import { networkSchema, cousinSchema, sisterSchema } from "../family-schema";
import { letters, placement, hasRows, priority } from "../learning";
import { entries, groups } from "../bank";
import raw from "../../../../content/family/network.json";
import { scriptRuns } from "../script-runs";
it("calculates undirected distances and the path to Shan", () => {
  expect(graph.counts).toEqual([27, 15, 5]);
  expect(graph.shortestPath("shan")).toEqual([
    "bangla",
    "assamese",
    "tai-ahom",
    "shan",
  ]);
  expect(graph.mutuals("sylheti")).toContain("persian");
  expect(graph.mutuals("shan")).toEqual(["tai-ahom"]);
  expect(graph.alsoThrough("shan")).toEqual({ "tai-ahom": ["khamti"] });
  expect(graph.node("persian").entries).toEqual(groups.persian.length);
  expect(graph.node("fa-hindi").degree).toBe(1);
  expect(degrees(graph.edges).size).toBe(48);
});
it("connects Chatgaiya and Rohingya with a cited comparison in both directions", () => {
  const s = sisters.find((s) => s.id === "chatgaiya")!;
  expect(sisters).toHaveLength(6);
  expect(s.connections).toContain("rohingya");
  expect(graph.shortestPath("rohingya")).toEqual([
    "bangla",
    "chatgaiya",
    "rohingya",
  ]);
  expect(graph.mutuals(s.id)).toContain("persian");
  expect(s.closeness.source).not.toBe("brief");
  for (const name of ["Chatgaiya", "চাটগাঁইয়া", "Chittagonian", "ctg"])
    expect(matchesLanguage(graph.node(s.id), name)).toBe(true);
  const cousin = profile("rohingya")!;
  expect(cousin.comparison?.with).toBe(s.id);
  expect(cousin.comparison?.rows).toHaveLength(3);
  for (const refs of [
    cousin.comparison!.sources,
    ...cousin.comparison!.notes.map((n) => n[2]),
  ])
    for (const ref of refs) expect(sources[ref].url).toMatch(/^https:/);
  for (const page of [s, cousin]) {
    const panel = page.cheatsheet.panels.find((p) => p.kind === "numbers");
    expect(panel?.rows.map((row) => row.n)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  }
});
it("derives lenders from the current bank even with stale snapshot degrees", () => {
  const net = networkSchema.parse(raw);
  net.nodes[1].degree = 3;
  const g = buildGraph(net, {
    entries: [...entries, { origin: { languages: ["Fixture"] } }],
  });
  expect(g.node("assamese").degree).toBe(1);
  expect(g.counts).toEqual([28, 15, 5]);
  expect(g.shortestPath("fa-fixture")).toEqual(["bangla", "fa-fixture"]);
  expect(g.edge("fa-fixture", "bangla").sources).toEqual(["bank"]);
});
it("breaks equal paths by family, contact, borrowing, then node order", () => {
  const net = networkSchema.parse(raw);
  const tie = {
    source: "odia",
    target: "tai-ahom",
    kind: "contact" as const,
    evidence: "fixture",
    sources: ["brief"],
  };
  net.edges.push(tie);
  expect(buildGraph(net, { entries }).shortestPath("tai-ahom")[1]).toBe("odia");
  net.edges.push(
    { ...tie, kind: "family", source: "sylheti" },
    { ...tie, kind: "family", source: "rajbongshi" },
  );
  expect(buildGraph(net, { entries }).shortestPath("tai-ahom")[1]).toBe(
    "rajbongshi",
  );
});
it("validates all profile schemas and rejects a missing row source", () => {
  expect(cousinNodes).toHaveLength(20);
  for (const n of cousinNodes)
    expect(cousinSchema.safeParse(profile(n.id)).success).toBe(true);
  for (const s of sisters) expect(sisterSchema.safeParse(s).success).toBe(true);
  const s = structuredClone(sisters[0]),
    p = s.cheatsheet.panels[0];
  if (p.kind === "facts") p.rows[0].source = "";
  expect(sisterSchema.safeParse(s).success).toBe(false);
  expect(
    hasRows({
      kind: "pronouns",
      title: "I",
      rows: [{ en: "I", sister: null }],
      sources: ["syl"],
    }),
  ).toBe(false);
});
it("generates parallel Indic blocks and non-contiguous Nagri letters", () => {
  const odia = letters("odia", "map"),
    dev = letters("maithili", "map"),
    as = letters("assamese", "diff"),
    sy = letters("sylheti", "nagri");
  expect([
    odia.consonants.length,
    odia.vowels.length,
    dev.consonants.length,
    dev.vowels.length,
  ]).toEqual([34, 11, 32, 11]);
  expect(odia.consonants.filter((c) => c.different).map((c) => c.text)).toEqual(
    ["ଳ", "ୱ"],
  );
  expect(odia.consonants[0].text).toBe("କ");
  expect(dev.consonants[0].text).toBe("क");
  expect(as.consonants.filter((c) => c.different).map((c) => c.text)).toEqual([
    "ৰ",
    "ৱ",
    "ক্ষ",
  ]);
  expect(as.vowels).toHaveLength(0);
  expect(letters("rajbongshi", "same")).toEqual({ consonants: [], vowels: [] });
  expect([sy.consonants.length, sy.vowels.length]).toEqual([27, 5]);
  expect(sy.consonants.slice(-3).map((t) => [t.text, t.bn])).toEqual([
    ["ꠠ", "ড়"],
    ["ꠡ", "শ"],
    ["ꠢ", "হ"],
  ]);
});
it("packs panels into the shortest column with stable reading order", () => {
  expect(placement([100, 200, 80, 50, 40], 3)).toEqual({
    slots: [
      { top: 0, column: 0 },
      { top: 0, column: 1 },
      { top: 0, column: 2 },
      { top: 96, column: 2 },
      { top: 116, column: 0 },
    ],
    height: 200,
  });
  expect(placement([20, 20, 35], 2).slots[2]).toEqual({ top: 36, column: 0 });
  expect(
    sisters[2].cheatsheet.panels
      .slice()
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, 4)
      .map((p) => p.kind),
  ).toEqual(["facts", "rules", "numbers", "pronouns"]);
});
it("preserves joiners, supplementary Tirhuta and script boundaries", () => {
  const runs = scriptRuns("hi ক‍্‌কकକꠍ𑒧ၵ", true);
  expect(runs.map((r) => r.lang)).toEqual([
    undefined,
    "as",
    "mai",
    "or",
    "syl",
    "mai",
    "shn",
  ]);
  expect(runs[1].text).toBe("ক‍্‌ক");
});
