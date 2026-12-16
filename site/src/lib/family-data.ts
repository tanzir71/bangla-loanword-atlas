import net from "../../../content/family/network.json";
import pages from "./family-pages.json";
import rawSources from "../../../content/family/sources.json";
import { entries } from "./bank";
import { buildGraph } from "./family";
import type { Network, Sister, Cousin, FamilyNode } from "./family-schema";
export const graph = buildGraph(net as unknown as Network, { entries });
export const sisters = pages.sisters as unknown as Sister[];
export const written = pages.cousins as unknown as Cousin[];
export const cousinNodes = graph.connections
  .filter((n) => n.group === "cousin")
  .sort((a, b) => b.degree - a.degree);
export const profile = (id: string) => written.find((c) => c.id === id);
export const sources: Record<string, { title: string; url: string }> =
  rawSources;
export const nativeLatin: Record<string, string> = {
  chatgaiya: "Chatgaiya",
  assamese: "Axomiya",
  rajbongshi: "Rangpuri",
  sylheti: "Sileti",
  odia: "Odia",
  maithili: "Maithili",
  shan: "kwam tai",
  bangla: "Bangla",
};

export function sisterCaption(s: Sister, phonetic: boolean) {
  return phonetic && s.aka && nativeLatin[s.id] === s.name ? s.aka : s.name;
}

// Keep the result list and graph highlighting in sync, including alternative names.
export function matchesLanguage(n: FamilyNode, query: string) {
  const term = query.trim().normalize("NFC").toLowerCase();
  const sister = sisters.find((s) => s.id === n.id);
  return [
    n.label,
    n.native,
    nativeLatin[n.id],
    sister?.aka,
    sister?.iso,
    profile(n.id)?.iso,
    profile(n.id)?.native?.text,
  ].some((name) => name?.normalize("NFC").toLowerCase().includes(term));
}
