import type { Panel, Sister } from "./family-schema";
const consonants = Array.from("কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ");
const vowels = Array.from("অআইঈউঊঋএঐওঔ");
const consonantKey =
  "ka kha ga gha ṅa ca cha ja jha ña ṭa ṭha ḍa ḍha ṇa ta tha da dha na pa pha ba bha ma ya ra la śa ṣa sa ha".split(
    " ",
  );
const vowelKey = "a ā i ī u ū ṛ e ai o au".split(" ");
type Tile = { text: string; bn: string; latin: string; different: boolean };
const tile = (
  text: string,
  bn: string,
  latin: string,
  different = false,
): Tile => ({ text, bn, latin, different });
export function letters(
  id: string,
  mode: Sister["cheatsheet"]["letters"]["mode"],
) {
  if (mode === "same") return { consonants: [], vowels: [] };
  if (mode === "nagri") {
    // Syloti Nagri has intervening vowel signs, so these code points are not contiguous.
    const bn = [...Array.from("কখগঘচছজঝটঠডঢতথদধনপফবভমরল"), "ড়", "শ", "হ"];
    const keys =
      "ko kho go gho co cho jo jho ṭo ṭho ḍo ḍho to tho do dho no po pho bo bho mo ro lo ṛo sho ho".split(
        " ",
      );
    return {
      consonants: bn.map((c, i) =>
        tile(String.fromCodePoint(0xa807 + i + (i >= 4 ? 1 : 0)), c, keys[i]),
      ),
      vowels: [0, 1, 3, 4, 5].map((n, i) =>
        tile(String.fromCodePoint(0xa800 + n), "অইউএও"[i], "aiueo"[i]),
      ),
    };
  }
  if (mode === "diff")
    return {
      consonants: [
        ...consonants.map((c, i) =>
          tile(c === "র" ? "ৰ" : c, c, consonantKey[i], c === "র"),
        ),
        tile("ৱ", "—", "wa", true),
        tile("ক্ষ", "ক্ষ", "kṣa", true),
      ],
      vowels: [],
    };
  const map = (chars: string[], keys: string[]) =>
    chars.map((c, i) =>
      tile(
        String.fromCodePoint(c.charCodeAt(0) + (id === "odia" ? 0x180 : -0x80)),
        c,
        keys[i],
      ),
    );
  const result = map(consonants, consonantKey);
  if (id === "odia")
    result.push(tile("ଳ", "—", "ḷa", true), tile("ୱ", "—", "wa", true));
  return { consonants: result, vowels: map(vowels, vowelKey) };
}
export function placement(heights: number[], columns: number, gap = 16) {
  const bottom = Array<number>(columns).fill(0);
  const slots = heights.map((h) => {
    const top = Math.min(...bottom),
      column = bottom.indexOf(top);
    bottom[column] += h + gap;
    return { top, column };
  });
  return { slots, height: Math.max(0, ...bottom) - (heights.length ? gap : 0) };
}
export const priority = (p: Panel) =>
  p.kind === "facts"
    ? 0
    : p.title.startsWith("read")
      ? 1
      : p.kind === "phrases"
        ? 2
        : p.kind === "numbers"
          ? 3
          : p.kind === "pronouns"
            ? 4
            : p.title.startsWith("question")
              ? 5
              : /verb/.test(p.title)
                ? 6
                : p.title.includes("saying no")
                  ? 7
                  : p.title.startsWith("case")
                    ? 8
                    : p.title.startsWith("plural")
                      ? 9
                      : p.kind === "pattern"
                        ? 10
                        : p.kind === "examples"
                          ? 11
                          : 12;
export const panelGroup = (p: Panel) =>
  [0, 2, 3, 5].includes(priority(p))
    ? "Say it"
    : p.kind === "vocab"
      ? "Words"
      : priority(p) === 1 || p.title === "sounds"
        ? "Read"
        : "Grammar";
export function hasRows(p: Panel) {
  if (!p.sources.length) return false;
  if (p.kind === "pattern") return !!p.words.length;
  if (p.kind === "rules") return !!p.rules.length;
  if (p.kind === "facts")
    return p.rows.some((r) => p.sources.includes(r.source));
  return p.rows.some((r) => !("sister" in r) || !!r.sister);
}
