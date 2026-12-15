"use client";
import { useEffect, useState, useRef, useMemo } from "react";
import { family, languages, total } from "../../lib/bank";
import { loadIndex, search } from "../../lib/search";
import { Dot } from "./ArrivalMap";
import { Gloss, Icon, openSearch } from "./Library";
import { Word, useLink } from "./Edition";
import "./search.css";

export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [engine, setEngine] = useState<Awaited<ReturnType<typeof loadIndex>>>();
  const [query, setQuery] = useState(""),
    [active, setActive] = useState(0);
  const link = useLink();
  const results = useMemo(
    () => (engine ? search(engine, query) : []),
    [query, engine],
  );
  useEffect(() => {
    function open() {
      if (document.querySelector("dialog[open]")) return;
      setQuery("");
      setActive(0);
      dialog.current?.showModal();
      input.current?.focus();
      loadIndex().then(setEngine);
    }
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else openSearch();
      }
    }
    window.addEventListener("atlas:search", open);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("atlas:search", open);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    if (dialog.current?.open)
      document
        .getElementById("match-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, results]);
  return (
    <dialog
      className="palette"
      ref={dialog}
      aria-label="Search the loanword bank"
      onClick={(e) => {
        if (e.currentTarget === e.target) dialog.current?.close();
      }}
    >
      <div>
        <div className="search-input">
          <Icon name="search" size={22} />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={
              results[active] ? "match-" + active : undefined
            }
            aria-label="Search in Bangla or English"
            value={query}
            placeholder={"Search " + total + " words"}
            onChange={(e) => {
              setActive(0);
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !results.length) return;
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                setActive(
                  (active + (e.key === "ArrowUp" ? -1 : 1) + results.length) %
                    results.length,
                );
              }
              if (e.key === "Enter") {
                e.preventDefault();
                location.assign(link("word/" + results[active].id + "/"));
              }
            }}
          />
          <button className="chip well" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <p className="meta" role="status">
          {!engine
            ? "Loading…"
            : !query.trim()
              ? "Song picks"
              : results.length
                ? results.length + " matches"
                : "No matches. Try a different spelling or meaning."}
        </p>
        <div role="listbox" aria-label="Search results" id="search-results">
          {results.map((entry, i) => (
            <a
              key={entry.id}
              tabIndex={-1}
              role="option"
              id={"match-" + i}
              aria-selected={i === active}
              href={link("word/" + entry.id + "/")}
              onMouseMove={() => setActive(i)}
            >
              <span>
                <Word entry={entry} size="title" />
                <span className="block t-en-small">
                  <Gloss entry={entry} full />
                </span>
              </span>
              <span className="meta">
                <Dot family={family(entry)} /> {languages[family(entry)].label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </dialog>
  );
}
export const SearchSheet = CommandPalette;
