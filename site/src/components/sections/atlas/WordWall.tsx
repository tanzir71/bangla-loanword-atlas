"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  family,
  groups,
  languages,
  phrases,
  themeMix,
  themes,
  tierNames,
  viaPersian,
  wallOrder,
  words,
} from "../../../lib/bank";
import { families, tiers, type Entry, type Family } from "../../../lib/types";
import { slug } from "../../../lib/paths";
import { fill, ink } from "../../ui/ArrivalMap";
import { useLink, Word } from "../../ui/Edition";
import { SectionHead, WordPopover } from "../../ui/Library";
import { StickyBar } from "../../ui/Nav";
import "./wall.css";

function WallWord({ e }: { e: Entry }) {
  const link = useLink(),
    timer = useRef<number>(0);
  const [tip, setTip] = useState<"left" | "right" | null>(null);
  function hide() {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTip(null), 100);
  }
  function show(el: HTMLElement) {
    if (!matchMedia("(min-width:768px) and (hover:hover)").matches) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () =>
        setTip(
          el.getBoundingClientRect().left + 330 > innerWidth ? "right" : "left",
        ),
      150,
    );
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!tip) return;
    function dismiss(e: KeyboardEvent) {
      if (e.key === "Escape") {
        window.clearTimeout(timer.current);
        setTip(null);
      }
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [tip]);
  return (
    <li>
      <a
        className="wall-word"
        style={{
          color:
            e.tier === "pick"
              ? ink(family(e))
              : e.tier === "avoid"
                ? "var(--ink-3)"
                : "var(--ink-2)",
        }}
        href={link("word/" + e.id + "/")}
        onMouseEnter={(ev) => show(ev.currentTarget)}
        onMouseLeave={hide}
        onFocus={(ev) => show(ev.currentTarget)}
        onBlur={hide}
      >
        <Word entry={e} size="wall" />
        {tip && (
          <span className={"pop " + tip}>
            <WordPopover entry={e} />
          </span>
        )}
      </a>
    </li>
  );
}
export function WordGrid({
  items,
  extra,
}: {
  items: Entry[];
  extra?: ReactNode;
}) {
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = grid.current!;
    let active = true;
    function measure() {
      if (!active || !el.clientWidth) return;
      const col =
        el.clientWidth /
        Number(getComputedStyle(el).getPropertyValue("--cols"));
      const sizes = Array.from(
        el.querySelectorAll<HTMLElement>(".wall-word"),
      ).map(
        (a) =>
          [
            a.parentElement!,
            a.firstElementChild!.getBoundingClientRect().width,
          ] as const,
      );
      for (const [li, w] of sizes)
        li.style.gridColumn = w > col - 12 ? "span 2" : "";
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts.ready.then(measure);
    return () => {
      active = false;
      ro.disconnect();
    };
  }, [items]);
  return (
    <ul className="word-grid" ref={grid} role="list">
      {wallOrder(items).map((e) => (
        <WallWord key={e.id} e={e} />
      ))}
      {extra && <li>{extra}</li>}
    </ul>
  );
}
type Group = { key: string; title: string; items: Entry[]; f?: Family };
export function WallGroup({
  group,
  compact = false,
  forceOpen = false,
}: {
  group: Group;
  compact?: boolean;
  forceOpen?: boolean;
}) {
  const { key, title, items, f } = group;
  const lang = f && languages[f],
    set = f && groups[f],
    link = useLink();
  const mix = themeMix(items),
    dominant = f ?? families.reduce((a, b) => (mix[a] >= mix[b] ? a : b));
  const limit = f === "persian" ? 26 : f === "arabic" ? 18 : 0;
  const [open, setOpen] = useState(!!limit),
    [all, setAll] = useState(false);
  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);
  const collapsed = compact && !open;
  const more = compact && limit && !all ? items.length - limit : 0;
  const label = (
    <>
      <i style={{ background: fill(dominant) }} />
      <strong className="t-en-h3">{title}</strong>
    </>
  );
  return (
    <section
      className={"wall-row" + (collapsed ? " collapsed" : "")}
      id={"wall-" + key}
    >
      {collapsed ? (
        <button
          className="accordion"
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          {label}
          <span className="meta">{items.length}</span>+
        </button>
      ) : (
        <>
          <div className="wall-label">
            <div>
              {f ? (
                <a href={link("language/" + f + "/")}>{label}</a>
              ) : key.startsWith("theme-") ? (
                <a href={link("theme/" + slug(title) + "/")}>{label}</a>
              ) : (
                label
              )}
              {lang && (
                <span
                  lang={lang.nativeLang}
                  dir={lang.dir}
                  className="native desktop"
                >
                  {lang.native}
                </span>
              )}
            </div>
            <p className="meta">
              {set ? (
                <>
                  {set.filter((e) => e.kind === "word").length} words ·{" "}
                  {set.filter((e) => e.kind === "phrase").length} phrases
                </>
              ) : (
                items.length + " entries"
              )}
            </p>
            {lang && set && (
              <p className="meta desktop">
                {lang.wallNote
                  .replace("{total}", String(set.length))
                  .replace(
                    "{viaPersian}",
                    String(set.filter(viaPersian).length),
                  )}
              </p>
            )}
            {compact && (
              <button
                aria-label={"Collapse " + title}
                aria-expanded="true"
                className="collapse-group"
                onClick={() => setOpen(false)}
              >
                −
              </button>
            )}
          </div>
          <WordGrid
            items={more > 0 ? wallOrder(items).slice(0, limit) : items}
            extra={
              more > 0 && (
                <button className="chip well" onClick={() => setAll(true)}>
                  +{more} more
                </button>
              )
            }
          />
        </>
      )}
    </section>
  );
}
type Filters = { lens: string; kind: string; family: string };
const defaults = { lens: "origin", kind: "words", family: "" };
const lenses = { origin: "By origin", theme: "By theme", song: "By song use" };
const kinds = {
  words: "Words " + words.length,
  phrases: "Phrases " + phrases.length,
};
function readFilters() {
  const p = new URLSearchParams(location.search);
  const lens = p.get("lens") || "origin",
    kind = p.get("kind") || "words",
    f = p.get("family") || "";
  return {
    lens: Object.hasOwn(lenses, lens) ? lens : "origin",
    kind: kind === "phrases" ? kind : "words",
    family: families.includes(f as Family) ? f : "",
  };
}
function Switch({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<string, string>;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {Object.entries(options).map(([key, text]) => (
        <button
          key={key}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
export function WordWall() {
  const [filters, set] = useState(defaults),
    [compact, resize] = useState(false),
    [target, jump] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function update(change: Partial<Filters>, animate = true) {
    const next = { ...filters, ...change },
      url = new URL(location.href);
    for (const key of Object.keys(defaults) as (keyof Filters)[]) {
      if (next[key] === defaults[key]) url.searchParams.delete(key);
      else url.searchParams.set(key, next[key]);
    }
    if (url.hash.startsWith("#wall-")) url.hash = "";
    history.replaceState(null, "", url);
    const apply = () => {
      set(next);
      jump("");
    };
    if (
      animate &&
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      document.startViewTransition(apply);
    else apply();
  }
  useEffect(() => {
    const media = matchMedia("(max-width:767px)");
    const size = () => resize(media.matches);
    function select(e: Event) {
      const f = (e as CustomEvent<Family>).detail;
      const url = new URL(location.href);
      url.searchParams.delete("lens");
      url.searchParams.delete("family");
      history.replaceState(null, "", url);
      set(readFilters());
      jump(f);
      requestAnimationFrame(() =>
        document.getElementById("wall-" + f)?.scrollIntoView(),
      );
    }
    const sync = () => {
      set(readFilters());
      jump(location.hash.replace("#wall-", ""));
    };
    sync();
    size();
    media.addEventListener("change", size);
    window.addEventListener("popstate", sync);
    window.addEventListener("atlas:family", select);
    return () => {
      media.removeEventListener("change", size);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("atlas:family", select);
    };
  }, []);
  const { lens, kind, family: chosen } = filters;
  const entries = (kind === "phrases" ? phrases : words).filter(
    (e) => !chosen || family(e) === chosen,
  );
  const rows: Group[] =
    lens === "origin"
      ? families.map((f) => ({
          key: f,
          f,
          title: languages[f].label,
          items: entries.filter((e) => family(e) === f),
        }))
      : lens === "theme"
        ? themes.map((t) => ({
            key: "theme-" + slug(t.name),
            title: t.name,
            items: entries.filter((e) => e.theme === t.name),
          }))
        : tiers.map((t) => ({
            key: t,
            title: tierNames[t],
            items: entries.filter((e) => e.tier === t),
          }));
  const controls = (
    <div className="controls">
      <Switch
        label="Group by"
        options={lenses}
        value={lens}
        onChange={(v) => update({ lens: v })}
      />
      <Switch
        label="Entry type"
        options={kinds}
        value={kind}
        onChange={(v) => update({ kind: v })}
      />
    </div>
  );
  return (
    <section className="section wall" id="words">
      <div className="wall-head">
        <SectionHead
          eyebrow="03 · every word"
          title={
            entries.length +
            " " +
            kind +
            ", " +
            (lens === "origin"
              ? "by where they came from"
              : lens === "theme"
                ? "by theme"
                : "by song use")
          }
        />
        {controls}
      </div>
      {chosen && (
        <button className="chip well" onClick={() => update({ family: "" })}>
          {languages[chosen as Family].label} ×
        </button>
      )}
      <p className="meta desktop wall-note">
        coloured: strongest song picks　 grey: handle with care　 hover any word
        for its road
      </p>
      {rows
        .filter((g) => g.items.length)
        .map((group) => (
          <WallGroup
            group={group}
            key={lens + kind + group.key}
            compact={compact}
            forceOpen={target === group.key || !!chosen}
          />
        ))}
      <StickyBar filter={() => dialog.current?.showModal()} />
      <dialog
        className="sheet filters"
        aria-label="Filter the word wall"
        ref={dialog}
      >
        <div className="split">
          <h2 className="t-en-h2">Filter the word wall</h2>
          <button
            className="chip well"
            onClick={() => {
              set(defaults);
              update(defaults, false);
            }}
          >
            Reset
          </button>
        </div>
        {controls}
        <label>
          Origin{" "}
          <select
            value={chosen}
            onChange={(ev) => update({ family: ev.target.value }, false)}
          >
            <option value="">All origins</option>
            {families.map((f) => (
              <option value={f} key={f}>
                {languages[f].label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="chip ink"
          onClick={() => {
            dialog.current?.close();
            document.getElementById("words")?.scrollIntoView();
          }}
        >
          Show {entries.length} {kind}
        </button>
      </dialog>
    </section>
  );
}
