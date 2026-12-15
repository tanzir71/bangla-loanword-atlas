import data from "../../../data/bank.json";
import context from "../../../content/languages.json";
import times from "../../../content/eras.json";
import {
  families,
  tiers,
  type Entry,
  type Family,
  type Stop,
  type Story,
  type LanguageInfo,
} from "./types";
import type { z } from "zod";
import type { erasSchema } from "./schema";

export const entries = data.entries as Entry[];
export const { updated } = data;
export const total = entries.length;
export const words = entries.filter((e) => e.kind === "word");
export const phrases = entries.filter((e) => e.kind === "phrase");
export const index = new Map(entries.map((e) => [e.id, e]));
export const byBangla = new Map(entries.map((e) => [e.bn, e]));
export const languages = context.families as Record<Family, LanguageInfo>;
export const stripOrder = context.stripOrder as Family[];
export const otherOrigins = context.otherOrigins as Record<
  string,
  string | null
>;
export const eras = times as z.infer<typeof erasSchema>;
export const tierNames = {
  pick: "Picks",
  hook: "Hooks with a catch",
  line: "For inside a line",
  spent: "Already spent",
  avoid: "Handle with care",
};
export const languageFamily = (l: string): Family =>
  families.find((f) => l.toLowerCase().startsWith(f)) ?? "other";
export const family = (e: Entry) => languageFamily(e.origin.root);
export const viaPersian = (e: Entry) =>
  /via Persian|through Persian/.test(e.origin.route);
export const languagesOnTheWay = new Set(
  entries.flatMap((e) => e.origin.languages),
).size;
export const sourceStatus = (e: Entry) =>
  e.source.type === "unverified"
    ? "unverified"
    : e.source.type === "partial"
      ? "partly"
      : "sourced";
export const tierCounts = Object.fromEntries(
  tiers.map((t) => [t, entries.filter((e) => e.tier === t).length]),
);
export const coverage = (["sourced", "partly", "unverified"] as const).map(
  (status) => ({
    status,
    count: entries.filter((e) => sourceStatus(e) === status).length,
  }),
);
export const themes = Array.from(new Set(entries.map((e) => e.theme)))
  .map((name) => ({ name, items: entries.filter((e) => e.theme === name) }))
  .sort((a, b) => b.items.length - a.items.length);
export const groups = Object.fromEntries(
  families.map((f) => [f, entries.filter((e) => family(e) === f)]),
) as Record<Family, Entry[]>;
export const themeMix = (items: Entry[]) =>
  Object.fromEntries(
    families.map((f) => [f, items.filter((e) => family(e) === f).length]),
  ) as Record<Family, number>;
export const wallOrder = (items: Entry[]) =>
  [...items].sort((a, b) => tiers.indexOf(a.tier) - tiers.indexOf(b.tier));
export const phraseFamily = (e: Entry) =>
  wallOrder(phrases.filter((p) => p.loanword?.includes(e.bn)));
export const headline = (e: Entry) => e.meaning.split(";")[0];
export const gloss = (e: Entry) => headline(e).split(",")[0];
export const routeName = (e: Entry) =>
  e.origin.route === "the Portuguese is from Arabic"
    ? "Portuguese, from Arabic"
    : [e.origin.root, e.origin.route].filter(Boolean).join(" · ");
export function prevNextInTheme(e: Entry) {
  const list = entries.filter((x) => x.theme === e.theme),
    i = list.findIndex((x) => x.id === e.id);
  return [
    list[(i + list.length - 1) % list.length],
    list[(i + 1) % list.length],
  ];
}
export function nextInFamily(e: Entry) {
  const list = groups[family(e)],
    i = list.findIndex((x) => x.id === e.id);
  return list
    .slice(i + 1)
    .concat(list.slice(0, i))
    .find((x) => x.tier !== "avoid");
}
export function relatedFor(e: Entry, story?: Story) {
  const pool = wallOrder(
    entries.filter(
      (x) => x.id !== e.id && x.tier !== "avoid" && x.tier !== "spent",
    ),
  );
  const get = (ids?: string[]) => ids?.map((id) => index.get(id)!);
  const r = story?.related;
  const same = (x: Entry) =>
    x.origin.languages.join("/") === e.origin.languages.join("/");
  return {
    nearby: get(r?.nearby),
    sameRoad:
      get(r?.sameRoad) ??
      pool.filter((x) => family(x) === family(e)).slice(0, 6),
    sameRoute: get(r?.sameRoute) ?? pool.filter(same),
    sameTheme:
      get(r?.sameTheme) ?? pool.filter((x) => x.theme === e.theme).slice(0, 3),
  };
}
export function journeyFor(e: Entry, story?: Story): Stop[] {
  if (story) return story.journey;
  const stops: Stop[] = e.origin.languages.map((lang) => {
    const hasForm = e.origin.root.startsWith(lang) && e.origin.form;
    return {
      lang,
      family: languageFamily(lang),
      form: hasForm || lang,
      translit: null,
      gloss: hasForm ? "" : "form not recorded",
      script: "mixed",
    };
  });
  return [
    ...stops,
    {
      lang: "Bangla",
      family: null,
      form: e.bn,
      translit: e.latin.toLowerCase(),
      script: "bn",
      gloss: e.meaning,
    },
  ];
}
export function roadFor(e: Entry, story?: Story): Story["chapters"] {
  if (story) return story.chapters;
  const lang = languages[family(e)];
  return [
    {
      step: lang.era?.label ?? e.origin.root,
      title: lang.roadLabel[0].toUpperCase() + lang.roadLabel.slice(1),
      body: lang.summary,
      mapLeg: lang.map.route,
      sources: [],
    },
  ];
}
export { default as copy } from "../../../content/atlas.json";

import selections from "../../../content/themes.json";
export const mobileThemes = selections.mobile;
export const themeExamples = (name: string) =>
  selections.tiles[name as keyof typeof selections.tiles]?.map((id) =>
    index.get(id)!,
  ) ?? [];

import nilam from "../../../content/stories/w-nilam.json";
import dom from "../../../content/stories/w-dom.json";
export const previewStops = (entry: Entry): Stop[] => {
  const story = [nilam, dom].find((s) => s.id === entry.id);
  return story ? (story.journey as Stop[]) : journeyFor(entry);
};
