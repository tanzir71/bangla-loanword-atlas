// node scripts/check-family.mjs [contentDir]
// Fails (exit 1) if a degree is wrong, an edge or panel cites an unknown source,
// or a sister page lacks a required field. Run it in CI next to the bank checks.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const dir =
  process.argv[2] ??
  fileURLToPath(new URL("../content/family", import.meta.url));
const read = (p) => JSON.parse(readFileSync(join(dir, p), "utf8"));
const net = read("network.json");
const sources = read("sources.json");
const errors = [];
const adj = new Map(net.nodes.map((n) => [n.id, new Set()]));
for (const e of net.edges) {
  if (!adj.has(e.source) || !adj.has(e.target))
    errors.push(`edge ${e.source}>${e.target}: unknown node`);
  adj.get(e.source)?.add(e.target);
  adj.get(e.target)?.add(e.source);
  if (!e.sources?.length)
    errors.push(`edge ${e.source}>${e.target}: no source`);
  for (const s of e.sources ?? [])
    if (!sources[s])
      errors.push(`edge ${e.source}>${e.target}: unknown source ${s}`);
  if (!["family", "borrowing", "contact"].includes(e.kind))
    errors.push(`edge ${e.source}>${e.target}: bad kind ${e.kind}`);
}
const dist = new Map([["bangla", 0]]);
const q = ["bangla"];
while (q.length) {
  const u = q.shift();
  for (const v of adj.get(u) ?? [])
    if (!dist.has(v)) {
      dist.set(v, dist.get(u) + 1);
      q.push(v);
    }
}
for (const n of net.nodes)
  if (dist.get(n.id) !== n.degree)
    errors.push(
      `node ${n.id}: stored degree ${n.degree}, BFS ${dist.get(n.id)}`,
    );
for (const f of readdirSync(join(dir, "sisters"))) {
  const s = read(join("sisters", f));
  for (const k of [
    "id",
    "name",
    "native",
    "standfirst",
    "alike",
    "different",
    "cheatsheet",
    "sources",
  ])
    if (!(k in s)) errors.push(`${f}: missing ${k}`);
  for (const p of s.cheatsheet?.panels ?? []) {
    if (!p.sources?.length)
      errors.push(`${f}: panel "${p.title}" has no source`);
    for (const x of p.sources ?? [])
      if (!sources[x])
        errors.push(`${f}: panel "${p.title}" cites unknown ${x}`);
  }
  for (const x of s.sources)
    if (!sources[x]) errors.push(`${f}: unknown source ${x}`);
}
const count = (d) => net.nodes.filter((n) => dist.get(n.id) === d).length;
console.log(
  `nodes ${net.nodes.length} · edges ${net.edges.length} · 1st ${count(1)} · 2nd ${count(2)} · 3rd ${count(3)}`,
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("family content OK");
