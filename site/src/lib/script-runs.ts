const blocks = [
  ["bn", 0x980, 0x9ff],
  ["mai", 0x900, 0x97f],
  ["or", 0xb00, 0xb7f],
  ["syl", 0xa800, 0xa82f],
  ["mai", 0x11480, 0x114df],
  ["shn", 0x1000, 0x109f],
] as const;
export function scriptRuns(text: string, assamese = false) {
  const runs: { lang?: string; text: string }[] = [];
  for (const char of text) {
    const cp = char.codePointAt(0)!,
      prev = runs.at(-1);
    let lang: string | undefined = blocks.find(
      ([, a, b]) => cp >= a && cp <= b,
    )?.[0];
    if (cp === 0x200d || cp === 0x200c) lang = prev?.lang;
    if (lang === "bn" && assamese) lang = "as";
    if (prev && prev.lang === lang) prev.text += char;
    else runs.push({ text: char, lang });
  }
  return runs;
}
