import MiniSearch from "minisearch";
import { entries, index } from "./bank";
import { base } from "./paths";
import type { Entry } from "./types";

export function normalize(text: string) {
  return text
    .replace(/[\u200c\u200d]/g, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .trim();
}
const options = {
  fields: [
    "bn",
    "latin",
    "sing",
    "meaning",
    "literal",
    "title",
    "theme",
    "form",
  ],
  processTerm: normalize,
  tokenize: (text: string) =>
    normalize(text)
      .split(/[^\p{L}\p{M}\p{N}]+/u)
      .filter(Boolean),
};
export function buildIndex() {
  const engine = new MiniSearch(options);
  engine.addAll(entries.map((e) => ({ ...e, form: e.origin.form })));
  return engine;
}
let cached: Promise<MiniSearch> | undefined;
export function loadIndex() {
  return (cached ??= fetch(base + "/search.json")
    .then((r) => {
      if (!r.ok) throw Error("Index unavailable");
      return r.text();
    })
    .then((text) => MiniSearch.loadJSON(text, options))
    .catch(() => buildIndex()));
}
export function search(engine: MiniSearch, query: string): Entry[] {
  const q = normalize(query);
  if (!q) return entries.filter((e) => e.tier === "pick").slice(0, 8);
  const exact = entries.filter(
    (e) => normalize(e.bn) === q || normalize(e.latin) === q,
  );
  const results = engine
    .search(q, {
      prefix: true,
      combineWith: "AND",
      boost: { bn: 6, latin: 6, sing: 4, form: 3, meaning: 2 },
    })
    .map((r) => index.get(r.id))
    .filter((e): e is Entry => !!e);
  return [...new Set([...exact, ...results])];
}
