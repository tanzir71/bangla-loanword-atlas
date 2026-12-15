"use client";
import { CommandPalette } from "./CommandPalette";
import { useRef, useState } from "react";
import { prevNextInTheme, total } from "../../lib/bank";
import type { Entry, Script } from "../../lib/types";
import { useEdition, useLink, Word } from "./Edition";
import { Icon, SearchPill, openSearch, Chip } from "./Library";

function Brand() {
  const script = useEdition(),
    link = useLink();
  return (
    <a
      className="pill brand"
      aria-label={script === "bn" ? "ধার - Dhar atlas" : "Dhar atlas"}
      href={link()}
    >
      {script === "bn" ? <span lang="bn">ধার</span> : "dhar"}
    </a>
  );
}
export function ScriptSwitch({ compact = false }: { compact?: boolean }) {
  const current = useEdition();
  function select(script: Script) {
    const url = new URL(location.href);
    url.searchParams.set("script", script);
    location.assign(url);
  }
  return (
    <div
      className={"pill switch" + (compact ? " compact" : "")}
      role="radiogroup"
      aria-label="Script"
    >
      {(["bn", "latin"] as const).map((s) => (
        <button
          key={s}
          role="radio"
          aria-checked={current === s}
          aria-label={s === "bn" ? "Bangla script" : "Phonetic English"}
          tabIndex={current === s ? 0 : -1}
          onClick={() => select(s)}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              select(s === "bn" ? "latin" : "bn");
            }
          }}
        >
          {s === "bn" ? (
            <span lang="bn">{compact ? "অ" : "বাংলা"}</span>
          ) : compact ? (
            "A"
          ) : (
            "Phonetic"
          )}
        </button>
      ))}
    </div>
  );
}
function Links({ active, close }: { active: string; close?: () => void }) {
  const link = useLink();
  return (
    <>
      {Object.entries({
        Atlas: "",
        Index: "a-z/",
        Routes: "#routes",
        Themes: "#themes",
        Sources: "sources/",
      }).map(([label, path]) => (
        <a
          key={label}
          aria-current={active === label ? "page" : undefined}
          onClick={close}
          href={link(path)}
        >
          {label}
        </a>
      ))}
    </>
  );
}
export function NavDesktop({ active = "Atlas" }: { active?: string }) {
  return (
    <nav aria-label="Main" className="nav-desktop">
      <div className="nav-start">
        <Brand />
        <ScriptSwitch />
      </div>
      <div className="pill sections">
        <Links active={active} />
      </div>
      <SearchPill />
    </nav>
  );
}
export function NavMobile({
  active = "Atlas",
  word = false,
}: {
  active?: string;
  word?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    link = useLink();
  const [shared, setShared] = useState("");
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title: document.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setShared("Link copied");
        setTimeout(() => setShared(""), 2200);
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        window.prompt("Copy this link", location.href);
    }
  }
  return (
    <nav className="nav-mobile" aria-label="Mobile">
      {word ? (
        <Chip
          tone="surface"
          href={link()}
          label={
            <>
              <Icon name="chevron-left" />
              Atlas
            </>
          }
        />
      ) : (
        <Brand />
      )}
      <div className="pill actions">
        <ScriptSwitch compact />
        <button aria-label="Search" onClick={openSearch}>
          <Icon name="search" size={20} />
        </button>
        {word ? (
          <button aria-label="Share entry" onClick={share}>
            <Icon name="share" />
          </button>
        ) : (
          <button aria-label="Menu" onClick={() => dialog.current?.showModal()}>
            <Icon name="menu" size={20} />
          </button>
        )}
      </div>
      {shared && (
        <span role="status" className="chip ink share-result">
          {shared}
        </span>
      )}
      <dialog ref={dialog} className="sheet" aria-label="Navigation">
        <div className="split">
          <Brand />
          <button className="chip well" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <div className="mobile-links">
          <Links active={active} close={() => dialog.current?.close()} />
        </div>
      </dialog>
    </nav>
  );
}
export function Nav({ active, word }: { active?: string; word?: boolean }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <CommandPalette />
      <NavDesktop active={active} />
      <NavMobile active={active} word={word} />
    </>
  );
}
export function StickyBar({
  entry,
  filter,
}: {
  entry?: Entry;
  filter?: () => void;
}) {
  const link = useLink();
  if (entry) {
    const [prev, next] = prevNextInTheme(entry);
    return (
      <nav className="sticky-bottom" aria-label="Theme neighbours">
        <a className="pill" href={link("word/" + prev.id + "/")}>
          <Icon name="chevron-left" />
          <Word entry={prev} size="" />
        </a>
        <a className="pill ink" href={link("word/" + next.id + "/")}>
          <span>
            Next in {entry.theme} · <Word entry={next} size="" />
          </span>
          <Icon name="arrow-right" />
        </a>
      </nav>
    );
  }
  return (
    <div className="sticky-bottom">
      <SearchPill placeholder={"Search " + total + " words"} shortcut={false} />
      <button className="pill ink" aria-label="Filter words" onClick={filter}>
        <Icon name="filter" size={20} />
      </button>
    </div>
  );
}
