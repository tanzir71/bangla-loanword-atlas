import type { Entry, Script } from "./types";
export const opposite = (script: Script) => (script === "bn" ? "latin" : "bn");
export const wordForm = (entry: Pick<Entry, "bn" | "latin">, script: Script) =>
  script === "bn" ? entry.bn : entry.latin.toLowerCase();
export const secondaryForm = (entry: Entry, script: Script) =>
  wordForm(entry, opposite(script));
export const langFor = (script: Script) => (script === "bn" ? "bn" : "bn-Latn");
export function sayIt(e: Entry, script: Script) {
  return e.sing
    ? [
        script === "bn" ? "sung as" : "say it:",
        e.sing,
        "·",
        e.syllables,
        e.syllables === 1 ? "syllable" : "syllables",
      ].join(" ")
    : null;
}
export const inlineTokens = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
export const renderInline = (text: string, script: Script) =>
  text.replace(inlineTokens, (_, bn, latin) => (script === "bn" ? bn : latin));
