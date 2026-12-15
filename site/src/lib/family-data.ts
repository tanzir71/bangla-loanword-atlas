import net from "../../../content/family/network.json";
import pages from "./family-pages.json";
import rawSources from "../../../content/family/sources.json";
import { entries } from "./bank";
import { buildGraph } from "./family";
import type { Network, Sister, Cousin } from "./family-schema";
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
  assamese: "Axomiya",
  rajbongshi: "Rangpuri",
  sylheti: "Sileti",
  odia: "Odia",
  maithili: "Maithili",
  shan: "kwam tai",
  bangla: "Bangla",
};
