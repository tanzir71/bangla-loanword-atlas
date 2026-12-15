"use client";
import { createContext, useContext } from "react";
import type { Script, Entry } from "../../lib/types";
import { wordForm, langFor, opposite, inlineTokens } from "../../lib/script";
import { pathFor } from "../../lib/paths";

const Edition = createContext<Script>("bn");
export function EditionProvider({
  value,
  children,
}: {
  value: Script;
  children: React.ReactNode;
}) {
  return <Edition.Provider value={value}>{children}</Edition.Provider>;
}
export const useEdition = () => useContext(Edition);
export function useLink() {
  const script = useEdition();
  return (path = "") => pathFor(script, path);
}
export function Word({
  entry,
  size = "word",
  secondary = false,
}: {
  entry: Pick<Entry, "bn" | "latin">;
  size?: string;
  secondary?: boolean;
}) {
  const script = useEdition(),
    s = secondary ? opposite(script) : script;
  return (
    <span
      lang={langFor(s)}
      className={
        size ? "t-" + (s === "bn" ? "bn" : "ph") + "-" + size : undefined
      }
    >
      {wordForm(entry, s)}
    </span>
  );
}
export function Mixed({ text, language }: { text: string; language?: string }) {
  return (
    <>
      {text
        .split(
          /([\u0980-\u09ff]+(?: [\u0980-\u09ff]+)*|[\u0600-\u06ff]+(?: [\u0600-\u06ff]+)*|[\u0900-\u097f]+|[\u0a80-\u0aff]+)/,
        )
        .map((run, i) => {
          if (!run || i % 2 === 0) return run;
          const rtl = /[\u0600-\u06ff]/.test(run);
          const lang = rtl
            ? language === "Persian"
              ? "fa"
              : language === "Urdu"
                ? "ur"
                : "ar"
            : /[\u0980-\u09ff]/.test(run)
              ? "bn"
              : /[\u0a80-\u0aff]/.test(run)
                ? "gu"
                : language === "Marathi" || run === "लिलाव"
                  ? "mr"
                  : "hi";
          return (
            <span key={i} lang={lang} dir={rtl ? "rtl" : "ltr"}>
              {run}
            </span>
          );
        })}
    </>
  );
}
export function Inline({ text }: { text: string }) {
  const script = useEdition();
  return (
    <>
      {text.split(inlineTokens).map((part, i) =>
        i % 3 === 0 ? (
          <Mixed text={part} key={i} />
        ) : i % 3 === (script === "bn" ? 1 : 2) ? (
          <span lang={langFor(script)} key={i}>
            {part}
          </span>
        ) : null,
      )}
    </>
  );
}
