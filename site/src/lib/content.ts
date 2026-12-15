import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { erasSchema, languagesSchema, storySchema } from "./schema";
import { byBangla, index, sourceStatus } from "./bank";
import { inlineTokens, wordForm } from "./script";
import type { Story } from "./types";

function read(file: string) {
  return JSON.parse(readFileSync(resolve("../content", file), "utf8"));
}
export function validateText(text: string) {
  const rest = text.replace(inlineTokens, (_, bn, latin) => {
    const entry = byBangla.get(bn);
    if (entry && wordForm(entry, "latin") !== latin)
      throw Error("Incorrect phonetic spelling for " + bn + " in " + text);
    return "";
  });
  if (/[\u0980-\u09ff]|\[\[|\]\]/.test(rest))
    throw Error("Missing or malformed inline token in " + text);
}
const languages = languagesSchema.parse(read("languages.json"));
const eras = erasSchema.parse(read("eras.json"));
for (const lang of Object.values(languages.families)) {
  [lang.summary, lang.wallNote, lang.roadLabel].forEach(validateText);
}
for (const card of eras.waysIn) {
  [card.title, card.body, card.years].forEach(validateText);
  if (!index.has(card.hero) || card.also.some((bn) => !byBangla.has(bn)))
    throw Error("Unknown entry in " + card.id);
}
export function validateStory(raw: unknown) {
  const story = storySchema.parse(raw);
  const entry = index.get(story.id);
  if (!entry) throw Error("Unknown story entry " + story.id);
  if (
    sourceStatus(entry) === "unverified" &&
    (story.map ||
      story.mapLegs ||
      story.chapters.some((c) => c.mapLeg) ||
      !story.summary?.includes("unverified"))
  )
    throw Error(
      "Unverified story must acknowledge uncertainty and omit routes",
    );
  for (const n of [
    ...story.chapters.flatMap((c) => c.sources),
    ...story.journey.map((j) => j.source),
  ]) {
    if (!story.sources.some((s) => s.n === n))
      throw Error("Unknown source " + n + " in " + story.id);
  }
  for (const id of Object.values(story.related ?? {}).flat()) {
    if (!index.has(id))
      throw Error("Unknown related entry " + id + " in " + story.id);
  }
  const prose = [
    story.summary,
    story.glossHeadline,
    story.glossRest,
    story.cousinsNote,
    story.usage?.meaningLong,
    story.usage?.phrase?.gloss,
    story.soundAlignment?.disclaimer,
    story.map?.indicator,
    ...story.chapters.flatMap((c) => [c.title, c.body, c.step]),
    ...story.journey.map((j) => j.gloss),
    ...(story.soundAlignment?.pairs.map((p) => p.note) ?? []),
  ];
  for (const s of prose) if (s) validateText(s);
  return story;
}
export const stories = new Map<string, Story>();
for (const file of readdirSync(resolve("../content/stories")).filter((f) =>
  f.endsWith(".json"),
)) {
  try {
    const story = validateStory(read("stories/" + file));
    if (file !== story.id + ".json")
      throw Error("Filename must match story ID");
    stories.set(story.id, story);
  } catch (e) {
    throw Error(file + ": " + String(e));
  }
}

import { themes, themeExamples, copy } from "./bank";
for (const { name } of themes) {
  const examples = themeExamples(name);
  if (!examples.length || examples.some((e) => e?.theme !== name))
    throw Error("Invalid tile examples for " + name);
}
for (const text of [
  copy.hero,
  copy.lead,
  copy.origins,
  copy.routes,
  ...Object.values(copy.stories).flatMap(Object.values),
])
  validateText(text);
