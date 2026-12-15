"use client";
import { Fragment, type ReactNode } from "react";
import {
  family,
  previewStops,
  languages,
  gloss,
  routeName,
  themeMix,
  themeExamples,
  mobileThemes,
  total,
} from "../../lib/bank";
import { families, type Family, type Entry, type Stop } from "../../lib/types";
import { slug, base, repo } from "../../lib/paths";
import { Word, Mixed, useLink } from "./Edition";
import { Dot, fill } from "./ArrivalMap";
import "./ui.css";

export function Icon({
  name,
  size = 18,
}: {
  name:
    | "search"
    | "menu"
    | "arrow-right"
    | "arrow-right1"
    | "chevron-left"
    | "external"
    | "filter"
    | "share"
    | "play";
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="icon"
      style={{
        width: size,
        height: size,
        maskImage: "url(" + base + "/icons/" + name + ".svg)",
      }}
    />
  );
}
type ChipProps = {
  label: ReactNode;
  tone?: "ink" | "surface" | "well";
  dot?: Family;
  href?: string;
  onClick?: () => void;
};
export function Chip({ label, tone = "well", dot, href, onClick }: ChipProps) {
  const props = {
    className: "chip " + tone,
    children: (
      <>
        {dot && <Dot family={dot} />}
        {label}
      </>
    ),
  };
  return href ? (
    <a {...props} href={href} />
  ) : onClick ? (
    <button {...props} onClick={onClick} />
  ) : (
    <span {...props} />
  );
}
export function Button({ label, href }: { label: ReactNode; href: string }) {
  return (
    <a className="chip ink primary" href={href}>
      {label}
      <Icon name="arrow-right" size={16} />
    </a>
  );
}
export const Stat = ({ value, label }: { value: number; label: string }) => (
  <div className="stat">
    <div className="t-en-stat">{value}</div>
    <div className="t-en-small">{label}</div>
  </div>
);
export function SectionHead({
  eyebrow,
  title,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="section-head">
      <div>
        <p className="meta">{eyebrow}</p>
        <h2 className="t-en-h2">{title}</h2>
      </div>
      {aside && <div className="aside">{aside}</div>}
    </header>
  );
}
export const openSearch = () => window.dispatchEvent(new Event("atlas:search"));
export function SearchPill({
  placeholder = "Search " + total + " words, in Bangla or English",
  shortcut = true,
}: {
  placeholder?: string;
  shortcut?: boolean;
}) {
  return (
    <button className="pill search-pill" onClick={openSearch}>
      <Icon name="search" size={20} />
      {placeholder}
      {shortcut && <kbd>⌘K</kbd>}
    </button>
  );
}
export function MixBar({ mix }: { mix: Record<Family, number> }) {
  const visible = families.filter((f) => mix[f]);
  const label = visible
    .map((f) => languages[f].label + " " + mix[f])
    .join(", ");
  return (
    <span className="mix" role="img" title={label} aria-label={label}>
      {visible.map((f) => (
        <i key={f} style={{ flex: mix[f], background: fill(f) }} />
      ))}
    </span>
  );
}
export function ThemeTile({ name, items }: { name: string; items: Entry[] }) {
  const link = useLink(),
    examples = themeExamples(name);
  return (
    <a
      className={"tile" + (mobileThemes.includes(name) ? " featured" : "")}
      href={link("theme/" + slug(name) + "/")}
    >
      <div className="split">
        <span className="t-en-label">{name}</span>
        <span className="meta">{items.length}</span>
      </div>
      <div className="examples">
        {(examples.length ? examples : items.slice(0, 3)).map((e) => (
          <Fragment key={e.id}>
            <Word entry={e} />{" "}
          </Fragment>
        ))}
      </div>
      <MixBar mix={themeMix(items)} />
    </a>
  );
}
export function Gloss({
  entry: e,
  full = false,
}: {
  entry: Entry;
  full?: boolean;
}) {
  return (
    <>
      <Word entry={e} secondary size="" /> ·{" "}
      <Mixed text={full ? e.meaning : gloss(e)} />
    </>
  );
}
export function WordCard({ entry: e }: { entry: Entry }) {
  const link = useLink(),
    f = family(e);
  return (
    <a className="word-card" href={link("word/" + e.id + "/")}>
      <span className="meta">
        <Dot family={f} /> {languages[f].label}
      </span>
      <Word entry={e} size="title" />
      <span className="card-gloss">
        <Gloss entry={e} />
      </span>
    </a>
  );
}
export function JourneyStop({
  stop: s,
  entry,
  step,
  last,
}: {
  stop: Stop;
  entry: Entry;
  step: number;
  last: boolean;
}) {
  return (
    <li className={"stop" + (last ? " last" : "")}>
      <Dot family={s.family} />
      <span className="meta">
        {String(step).padStart(2, "0")} · {s.lang}
      </span>
      <div className="stop-form">
        {s.script === "bn" ? (
          <Word entry={entry} size="display" />
        ) : s.script === "mixed" ? (
          <Mixed text={s.form} language={s.lang} />
        ) : (
          <span lang={s.script} dir={s.dir ?? "ltr"}>
            {s.form}
          </span>
        )}
      </div>
      <span className="t-en-small">
        {s.script === "bn" ? (
          <>
            <Word entry={entry} secondary size="" /> ·{" "}
          </>
        ) : (
          s.translit && s.translit + " · "
        )}
        <Mixed text={s.gloss} />
      </span>
    </li>
  );
}
export function PhraseRow({ entry: e }: { entry: Entry }) {
  const link = useLink();
  return (
    <a className="phrase split" href={link("word/" + e.id + "/")}>
      <span>
        <Word entry={e} />
        <span className="block t-en-small">
          <Gloss entry={e} full />
        </span>
      </span>
      <Chip label={e.tier} tone={e.tier === "pick" ? "ink" : "well"} />
    </a>
  );
}
export function SourceRow({
  n,
  title,
  detail,
  usedFor,
  url,
}: {
  n: number;
  title: string;
  detail?: string;
  usedFor?: string;
  url: string;
}) {
  const href =
    url === "../data/bank.json" ? repo + "/blob/main/data/bank.json" : url;
  return (
    <a href={href} className="source" target="_blank" rel="noopener noreferrer">
      <span className="meta">{n}</span>
      <span>
        <span className="t-en-label">
          <Mixed text={title} />
        </span>
        {detail && (
          <span className="block t-en-small">
            <Mixed text={detail} />
          </span>
        )}
      </span>
      <span className="meta desktop">{usedFor}</span>
      <Icon name="external" size={16} />
    </a>
  );
}
export function WordPopover({ entry: e }: { entry: Entry }) {
  return (
    <span role="tooltip" className="word-tip ink">
      <span className="t-mono-small">
        {routeName(e)} · {e.theme}
      </span>
      <span>
        <Word entry={e} size="title" />{" "}
        <span className="t-en-small">
          <Gloss entry={e} />
        </span>
      </span>
      <span className="t-mono-small">
        {previewStops(e).map((s, i) => (
          <span key={i}>
            <Dot family={s.family} />{" "}
            {s.script === "bn" ? (
              <Word entry={e} size="" />
            ) : (
              <Mixed text={s.translit || s.form} language={s.lang} />
            )}{" "}
          </span>
        ))}
      </span>
      <span className="inline-flex items-center gap-2">
        Open entry <Icon name="arrow-right" size={16} />
      </span>
    </span>
  );
}
