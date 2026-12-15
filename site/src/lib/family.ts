import type { Edge, FamilyNode, Network } from "./family-schema";
import { families } from "./types";
import { slug } from "./paths";

type Bank = {
  entries: { origin: { languages: string[]; root?: string; route?: string } }[];
};
const rank = { family: 0, contact: 1, borrowing: 2 };
export function degrees(edges: Edge[]) {
  const result = new Map([["bangla", 0]]),
    queue = ["bangla"];
  for (const current of queue)
    for (const e of edges) {
      const next =
        e.source === current
          ? e.target
          : e.target === current
            ? e.source
            : null;
      if (next && !result.has(next)) {
        result.set(next, result.get(current)! + 1);
        queue.push(next);
      }
    }
  return result;
}

export function buildGraph(network: Network, bank: Bank) {
  const roads = new Map<string, number>();
  for (const entry of bank.entries)
    for (const name of new Set(entry.origin.languages))
      roads.set(name, (roads.get(name) ?? 0) + 1);
  const nodes = network.nodes
    .filter((n) => n.group !== "lender" || roads.has(n.label))
    .map((n) => ({ ...n }));
  const known = new Set(nodes.map((n) => n.id));
  const edges = network.edges
    .filter(
      (e) =>
        known.has(e.source) &&
        known.has(e.target) &&
        e.sources.length &&
        e.evidence,
    )
    .map((e) => ({ ...e }));
  const positions: Record<string, number[]> = { ...network.layout.pos };
  for (const [label, count] of roads) {
    let lender = nodes.find((n) => n.label === label);
    const family = families.find((f) => f === label.toLowerCase()) ?? "other";
    if (!lender) {
      const id = family === "other" ? "fa-" + slug(label) : family;
      lender = {
        id,
        label,
        degree: 1,
        group: "lender",
        family,
        cluster: family === "other" ? "further-afield" : undefined,
      };
      const i = nodes.filter((n) => n.cluster).length;
      positions[id] = [345 + (i % 5) * 11, 324 - Math.floor(i / 5) * 13];
      nodes.push(lender);
    }
    lender.roadCount = count;
    const roots = bank.entries.filter((e) =>
      e.origin.root?.toLowerCase().startsWith(label.toLowerCase()),
    );
    if (family !== "other") lender.entries = roots.length;
    let edge = edges.find(
      (e) =>
        (e.source === lender.id && e.target === "bangla") ||
        (e.target === lender.id && e.source === "bangla"),
    );
    if (!edge) {
      edge = {
        source: lender.id,
        target: "bangla",
        kind: "borrowing",
        sources: ["bank"],
        evidence: "",
      };
      edges.push(edge);
    }
    const via =
      family === "arabic"
        ? roots.filter((e) =>
            /via Persian|through Persian/.test(e.origin.route ?? ""),
          ).length
        : 0;
    edge.evidence =
      family === "other"
        ? "Appears on the road of " +
          count +
          " " +
          (count === 1 ? "entry" : "entries") +
          " in the bank."
        : "Lent " +
          roots.length +
          " entries to the bank" +
          (via ? " (" + via + " of them came through Persian)" : "") +
          ".";
  }
  const distances = degrees(edges);
  for (const n of nodes) {
    const degree = distances.get(n.id);
    if (degree === undefined) throw Error("Unreachable node " + n.id);
    n.degree = degree;
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  function node(id: string): FamilyNode {
    const found = byId.get(id);
    if (!found) throw Error("Unknown language " + id);
    return found;
  }
  const edge = (a: string, b: string) =>
    edges.find(
      (e) =>
        (e.source === a && e.target === b) ||
        (e.source === b && e.target === a),
    )!;
  const neighbours = (id: string) =>
    nodes.filter((n) => edge(id, n.id)).map((n) => n.id);
  const parents = (id: string) =>
    neighbours(id).filter((x) => node(x).degree === node(id).degree - 1);
  // A direct connection shares its other first-degree neighbours with Bangla.
  const mutuals = (id: string) =>
    node(id).degree === 1
      ? neighbours(id).filter((x) => node(x).degree === 1)
      : parents(id);
  function shortestPath(id: string): string[] {
    if (id === "bangla") return [id];
    // Stable sort retains the source node order after the relation tie-break.
    const parent = parents(id).sort(
      (a, b) => rank[edge(id, a).kind] - rank[edge(id, b).kind],
    )[0];
    return [...shortestPath(parent), id];
  }
  const alsoThrough = (id: string): Record<string, string[]> =>
    Object.fromEntries(
      parents(id)
        .filter((p) => p !== "bangla")
        .map(
          (p) =>
            [
              p,
              neighbours(p).filter(
                (x) => x !== id && node(x).degree === node(id).degree,
              ),
            ] as const,
        )
        .filter(([, siblings]) => siblings.length),
    );
  const connections = nodes
    .filter((n) => n.degree)
    .sort((a, b) => a.degree - b.degree);
  return {
    nodes,
    edges,
    positions,
    node,
    edge,
    neighbours,
    parents,
    mutuals,
    shortestPath,
    alsoThrough,
    connections,
    counts: [1, 2, 3].map((d) => nodes.filter((n) => n.degree === d).length),
  };
}
export const ordinal = (d: number) =>
  ["you", "1st", "2nd", "3rd"][d] ?? d + "th";
export const relation = (e: Edge) =>
  e.kind === "borrowing"
    ? "borrowed · words moved"
    : e.kind === "contact"
      ? "contact · long-time neighbours"
      : "family · " +
        ([e.source, e.target].includes("bangla") ? "sister" : "same branch");
export const destination = (n: FamilyNode) =>
  n.group === "self"
    ? "family/"
    : n.group === "lender"
      ? "routes/" + n.family + "/"
      : "family/" + (n.group === "cousin" ? "cousins/" : "") + n.id + "/";
