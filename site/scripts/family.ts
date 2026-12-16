import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildGraph } from "../src/lib/family";
import {
  networkSchema,
  sourceSchema,
  sisterSchema,
  cousinSchema,
  referenceSchema,
} from "../src/lib/family-schema";
import bank from "../../data/bank.json";
const dir = "../content/family/";
const read = (p: string) => JSON.parse(readFileSync(dir + p + ".json", "utf8"));
const files = (p: string) =>
  readdirSync(dir + p)
    .filter((f) => f.endsWith(".json"))
    .map((f) => p + "/" + f.slice(0, -5));
const sources = sourceSchema.parse(read("sources")),
  network = networkSchema.parse(read("network")),
  reference = referenceSchema.parse(read("bangla-reference"));
function check(ok: unknown, message: string) {
  if (!ok) throw Error(message);
}
function checkRefs(data: unknown) {
  if (!data || typeof data !== "object") return;
  for (const [key, value] of Object.entries(data)) {
    if (key === "sources" || key === "source")
      for (const ref of [value].flat())
        check(Object.hasOwn(sources, ref), "Unknown source " + ref);
    else checkRefs(value);
  }
}
for (const [key, source] of Object.entries(sources))
  check(
    source.url || ["brief", "bank-editorial"].includes(key),
    "Missing URL " + key,
  );
checkRefs(reference);
const ids = new Set(network.nodes.map((n) => n.id));
check(ids.size === network.nodes.length, "Duplicate id");
for (const n of network.nodes)
  check(network.layout.pos[n.id], "Missing layout " + n.id);
for (const e of network.edges) {
  check(
    e.source !== e.target && ids.has(e.source) && ids.has(e.target),
    "Invalid edge " + e.source + " " + e.target,
  );
  checkRefs({ sources: e.sources });
}
const graph = buildGraph(network, bank);
const sisters = files("sisters")
  .map((file) => {
    const s = sisterSchema.parse(read(file));
    check(
      file === "sisters/" + s.id && graph.node(s.id).group === "sister",
      "Bad sister " + file,
    );
    checkRefs(s);
    for (const row of [
      ...s.alike,
      ...s.different,
      ...(s.callout ? [s.callout] : []),
    ])
      checkRefs({ sources: row[2] });
    for (const word of s.words) {
      checkRefs({ sources: word[6] });
      check(
        !word[5] ||
          bank.entries.some((e) => e.id === word[5] && e.bn === word[0]),
        "Unknown word " + word[5],
      );
    }
    for (const id of [s.prev, s.next])
      check(graph.node(id).group === "sister", "Missing sister " + id);
    for (const id of [...s.connections, ...s.mutual])
      check(graph.edge(s.id, id), "Unknown link " + id);
    for (const [parent, children] of Object.entries(s.beyond))
      for (const id of children)
        check(
          s.connections.includes(parent) && graph.edge(parent, id),
          "Invalid child " + id,
        );
    return s;
  })
  .sort((a, b) => a.order - b.order);
check(
  sisters.length === network.nodes.filter((n) => n.group === "sister").length,
  "Missing sister page",
);
for (const [i, s] of sisters.entries()) {
  check(
    s.prev === sisters.at(i - 1)?.id &&
      s.next === sisters[(i + 1) % sisters.length].id,
    "Broken sister paging " + s.id,
  );
}
const cousins = files("cousins").map((file) => {
  const c = cousinSchema.parse(read(file));
  checkRefs(c);
  check(
    file === "cousins/" + c.id && graph.node(c.id).group === "cousin",
    "Bad cousin " + file,
  );
  if (c.comparison) {
    const { with: parentId } = c.comparison;
    const parent = sisters.find((s) => s.id === parentId);
    check(
      parent?.connections.includes(c.id) &&
        graph.parents(c.id).includes(c.comparison.with),
      "Comparison needs a direct sister connection " + file,
    );
    for (const [, , sources] of c.comparison.notes) checkRefs({ sources });
  }
  if (c.path)
    check(
      c.path.join("/") === graph.shortestPath(c.id).join("/"),
      "Stale path " + file,
    );
  return c;
});
for (const s of [...sisters, ...cousins]) {
  for (const p of s.cheatsheet.panels) {
    if (p.kind === "facts")
      for (const row of p.rows)
        check(
          p.sources.includes(row.source),
          "Missing fact citation " + row.source,
        );
    if (p.kind === "phrases")
      for (const r of p.rows)
        check(reference.phrases[r.en], "Unknown phrase " + r.en);
    if (p.kind === "pronouns")
      for (const r of p.rows)
        check(
          reference.pronouns.some((x) => x.en === r.en),
          "Unknown pronoun " + r.en,
        );
    if (p.kind === "numbers")
      for (const r of p.rows)
        check(
          reference.numbers.some((x) => x.n === r.n),
          "Unknown number " + r.n,
        );
  }
}
writeFileSync(
  "src/lib/family-pages.json",
  JSON.stringify({ sisters, cousins }),
);
console.log(
  "Validated " +
    sisters.length +
    " sisters and " +
    cousins.length +
    " written cousins",
);
