import { base, origin } from "./paths";
export function alternates(script: string, path = "") {
  const url = (s: string) => origin + base + "/" + s + "/" + path;
  return {
    canonical: url(script),
    languages: { "bn-Beng": url("bn"), "bn-Latn": url("latin") },
  };
}
export const metadataFor =
  (path: string, title: string) =>
  async ({ params }: { params: Promise<{ script: string }> }) => ({
    title,
    alternates: alternates((await params).script, path),
  });
export const title =
  "Bangla Loanword Atlas - Origins of Bengali Words and Phrases - ধার";
export const description =
  "Explore the origins and meanings of Bengali loanwords and phrases, their journeys into Bangla and their use in lyrics. Read in Bangla script or phonetic English.";
