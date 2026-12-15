"use client";
import { useState, type ReactNode } from "react";
import { families, tiers, type Family, type Entry } from "../../lib/types";
import {
  entries,
  languages,
  family,
  groups,
  tierNames,
  themes,
  sourceStatus,
  themeMix,
  words,
  phrases,
} from "../../lib/bank";
import { Nav } from "../ui/Nav";
import { Footer, Meter } from "./atlas/End";
import { WallGroup, WordGrid } from "./atlas/WordWall";
import { Dot, ArrivalMap } from "../ui/ArrivalMap";
import { Chip, MixBar, SourceRow } from "../ui/Library";
import { useEdition, useLink, Word, Inline, Mixed } from "../ui/Edition";
import "./browse.css";

function Page({
  children,
  active = "",
}: {
  children: ReactNode;
  active?: string;
}) {
  const link = useLink();
  return (
    <div className="wrap">
      <Nav active={active} />
      <main id="main" className="browse">
        <Chip label="← Atlas" href={link()} />
        {children}
      </main>
      <Footer />
    </div>
  );
}
export function LanguagePage({ family: f }: { family: Family }) {
  const l = languages[f],
    set = groups[f];
  return (
    <Page active="Routes">
      <div className="language-banner">
        <div>
          <h1 className="t-en-display">
            <Dot family={f} /> {l.label}{" "}
            <span lang={l.nativeLang} dir={l.dir}>
              {l.native}
            </span>
          </h1>
          <p className="meta">
            {l.roadLabel} {l.era && " · " + l.era.label}
          </p>
          <p className="t-en-lead">
            <Inline text={l.summary} />
          </p>
          <p className="meta">Language context · {l.status}</p>
        </div>
        {f !== "other" && (
          <div>
            <div className="desktop">
              <ArrivalMap variant="desktop" highlight={f} />
            </div>
            <div className="mobile">
              <ArrivalMap
                variant={l.road === "land" ? "crop-dom" : "mobile"}
                highlight={f}
              />
            </div>
          </div>
        )}
      </div>
      {[words, phrases].map((list, i) => {
        const items = list.filter((e) => set.includes(e));
        return (
          <section className="browse-group" key={i}>
            <h2 className="t-en-h2">
              {items.length} {i ? "phrase" : "word"}
              {items.length === 1 ? "" : "s"}
            </h2>
            <WordGrid items={items} />
          </section>
        );
      })}
      {!!l.sources.length && (
        <section className="browse-group">
          <h2 className="t-en-h2">Sources</h2>
          {l.sources.map((s, i) => (
            <SourceRow {...s} key={i} n={i + 1} />
          ))}
        </section>
      )}
    </Page>
  );
}
export function ThemePage({ name }: { name: string }) {
  const items = themes.find((t) => t.name === name)!.items;
  return (
    <Page active="Themes">
      <div className="theme-banner">
        <p className="meta">theme · {items.length} entries</p>
        <h1 className="t-en-display">{name}</h1>
        <MixBar mix={themeMix(items)} />
      </div>
      {families.map((f) => {
        const list = items.filter((e) => family(e) === f);
        return list.length ? (
          <WallGroup
            key={f}
            group={{ key: f, title: languages[f].label, items: list, f }}
          />
        ) : null;
      })}
    </Page>
  );
}
const keys = {
  bn: "Bangla",
  latin: "Phonetic",
  meaning: "Meaning",
  family: "Origin",
  tier: "Song use",
};
type Key = keyof typeof keys;
export function Alphabet() {
  const script = useEdition(),
    link = useLink();
  const [origin, setOrigin] = useState(""),
    [tier, setTier] = useState(""),
    [sort, setSort] = useState<Key>(script),
    [desc, reverse] = useState(false);
  const collator = new Intl.Collator(sort === "bn" ? "bn" : "en", {
    sensitivity: "base",
  });
  const val = (e: Entry) =>
    sort === "family" ? languages[family(e)].label : e[sort];
  const items = entries
    .filter(
      (e) => (!origin || family(e) === origin) && (!tier || tier === e.tier),
    )
    .sort(
      (a, b) =>
        (desc ? -1 : 1) *
        (sort === "tier"
          ? tiers.indexOf(a.tier) - tiers.indexOf(b.tier)
          : collator.compare(val(a), val(b))),
    );
  return (
    <Page active="Index">
      <h1 className="t-en-display">A–Z index</h1>
      <div className="sorts">
        <label>
          Origin
          <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
            <option value="">All origins</option>
            {families.map((f) => (
              <option key={f} value={f}>
                {languages[f].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Song use
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="">All tiers</option>
            {tiers.map((t) => (
              <option value={t} key={t}>
                {tierNames[t]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Key);
              reverse(false);
            }}
          >
            {Object.entries(keys).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <button className="chip well" onClick={() => reverse(!desc)}>
          {desc ? "Descending ↓" : "Ascending ↑"}
        </button>
      </div>
      <p className="meta" role="status">
        {items.length} entries
      </p>
      <ul className="directory">
        {items.map((e) => (
          <li key={e.id}>
            <a href={link("word/" + e.id + "/")}>
              <Word entry={e} size="title" />
              <Word entry={e} secondary />
              <span>
                <Mixed text={e.meaning} />
              </span>
              <span className="meta">
                <Dot family={family(e)} /> {languages[family(e)].label}
              </span>
              <span className="meta">{e.tier}</span>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}
export function SourcesPage({ children }: { children: ReactNode }) {
  const unverified = entries.filter((e) => sourceStatus(e) === "unverified");
  return (
    <Page active="Sources">
      <h1 className="t-en-display">Sources and method</h1>
      <Meter />
      <article className="prose">{children}</article>
      <section className="browse-group">
        <h2 className="t-en-h2">{unverified.length} unverified origins</h2>
        <WordGrid items={unverified} />
      </section>
    </Page>
  );
}
