"use client";
import { Fragment, useRef, useState } from "react";
import {
  byBangla,
  copy,
  entries,
  eras,
  gloss,
  groups,
  index,
  languages,
  languagesOnTheWay,
  stripOrder,
  total,
  viaPersian,
} from "../../../lib/bank";
import type { Family } from "../../../lib/types";
import { ArrivalMap, Dot, FamilyTip, fill } from "../../ui/ArrivalMap";
import { Word, Inline, useEdition, useLink } from "../../ui/Edition";
import { SectionHead, Stat, Chip, Gloss } from "../../ui/Library";
import "./overview.css";

function Legend() {
  return (
    <div className="legend meta">
      {eras.waysIn.slice(0, 2).map(({ families }, i) => (
        <div key={i}>
          <span>
            {(i
              ? [...families, "english" as const].sort(
                  (a, b) => stripOrder.indexOf(a) - stripOrder.indexOf(b),
                )
              : families
            ).map((f) => (
              <i key={f} style={{ background: fill(f) }} />
            ))}
          </span>
          {languages[families[0]].roadLabel}
          <span className="desktop"> · {copy.legend[i]}</span>
        </div>
      ))}
      <p className="desktop">line weight = number of entries</p>
    </div>
  );
}
const pick = (f: Family) =>
  window.dispatchEvent(new CustomEvent("atlas:family", { detail: f }));
export function Hero() {
  const phonetic = useEdition() === "latin";
  return (
    <section className="hero" id="routes">
      <div className="intro">
        <p className="meta">an atlas of borrowed bangla · v1</p>
        <h1 className={phonetic ? "t-ph-hero" : "t-bn-hero"}>
          <Inline text={copy.hero} />
        </h1>
        {phonetic && (
          <p className="subtitle">
            <span lang="bn">ধার করা শব্দ</span> · borrowed words
          </p>
        )}
        <p className="t-en-lead">{copy.lead}</p>
        <div className="stats">
          <Stat value={total} label="entries" />
          <Stat value={languagesOnTheWay} label="languages on the way" />
          <Stat
            value={entries.filter(viaPersian).length}
            label="came via Persian"
          />
        </div>
        <div className="desktop">
          <Legend />
        </div>
      </div>
      <div className="desktop">
        <ArrivalMap variant="desktop" onSelect={pick} />
      </div>
      <div className="mobile">
        <ArrivalMap variant="mobile" onSelect={pick} />
        <Legend />
      </div>
    </section>
  );
}
export function LanguageStrip() {
  return (
    <section className="section glance">
      <SectionHead
        eyebrow="01 · at a glance"
        title={"Where the " + total + " came from"}
        aside={copy.origins}
      />
      <div className="minor desktop">
        {stripOrder.slice(-2).map((f) => (
          <a href={"#wall-" + f} key={f} onClick={() => pick(f)}>
            <Dot family={f} /> {languages[f].label}{" "}
            <span className="meta">{groups[f].length}</span>
          </a>
        ))}
      </div>
      <div className="strip">
        {stripOrder.map((f, i) => (
          <a
            className={i > 3 ? "align-end" : ""}
            key={f}
            href={"#wall-" + f}
            style={{ flex: groups[f].length, background: fill(f) }}
            aria-label={groups[f].length + " " + languages[f].label}
            onClick={() => pick(f)}
          >
            <FamilyTip family={f} />
            {i < 5 && (
              <span className="count">
                <span className="t-en-h2">{groups[f].length} </span>
                <span className="meta">{languages[f].label}</span>
              </span>
            )}
          </a>
        ))}
      </div>
      <div className="strip-list">
        {stripOrder.map((f) => (
          <a
            className="split"
            href={"#wall-" + f}
            key={f}
            onClick={() => pick(f)}
          >
            <span>
              <Dot family={f} /> {languages[f].label}
            </span>
            <span className="meta">{groups[f].length}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
export function EraTimeline() {
  const { axis, bars } = eras;
  const scale = (year: number) =>
    ((year - axis.from) / (axis.to - axis.from)) * 100 + "%";
  const link = useLink();
  return (
    <div className="timeline desktop">
      {bars.map(({ family: f, from, to, label }) => (
        <div
          className={"era " + f}
          key={f}
          style={{
            marginLeft: scale(from),
            width: scale(axis.from + to - from),
            background: fill(f),
          }}
        >
          <a href={link("language/" + f + "/")}>
            {label}{" "}
            <span>
              {from}–{to}
            </span>
          </a>
        </div>
      ))}
      <div className="axis">
        {Array.from(
          { length: Math.ceil((axis.to - axis.from) / axis.ticksEvery) },
          (_, i) => axis.from + i * axis.ticksEvery,
        ).map((t) => (
          <span className="meta" key={t} style={{ left: scale(t) }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
export function WaysIn() {
  const [active, set] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const link = useLink();
  return (
    <section className="section ways">
      <SectionHead
        eyebrow="02 · three ways in"
        title="Court, port and empire"
        aside={copy.routes}
      />
      <EraTimeline />
      <div
        className="way-grid"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          set(
            Math.round(
              (el.scrollLeft / (el.scrollWidth - el.clientWidth)) *
                (eras.waysIn.length - 1),
            ) || 0,
          );
        }}
      >
        {eras.waysIn.map((card) => {
          const e = index.get(card.hero)!;
          return (
            <article className="way-card" key={card.id}>
              <div className="way-chips">
                {card.id === "afield" ? (
                  <>
                    <Chip
                      dot="other"
                      label="Japanese"
                      href={link("language/other/")}
                    />
                    <Chip
                      dot="other"
                      label="Greek"
                      href={link("language/other/")}
                    />
                    <Chip
                      label={"+" + (languagesOnTheWay - 2)}
                      href={link("language/other/")}
                    />
                  </>
                ) : (
                  card.families.map((f) => (
                    <Chip
                      key={f}
                      dot={f}
                      label={languages[f].label}
                      href={link("language/" + f + "/")}
                    />
                  ))
                )}
              </div>
              <div className="split">
                <h3 className="t-en-h3">{card.title}</h3>
                <span className="meta">{card.years}</span>
              </div>
              <a className="way-word" href={link("word/" + e.id + "/")}>
                <Word entry={e} size="display" />
                <span className="meta">
                  <Gloss entry={e} />
                </span>
              </a>
              <div className="more-words">
                {card.also.map((bn, i) => {
                  const other = byBangla.get(bn)!;
                  return (
                    <Fragment key={bn}>
                      {i > 0 && " · "}
                      <a
                        href={link("word/" + other.id + "/")}
                        title={gloss(other)}
                      >
                        <Word entry={other} />
                      </a>
                    </Fragment>
                  );
                })}
              </div>
              <p className="t-en-small">
                <Inline text={card.body} />
              </p>
              <p className="meta">
                {card.families.reduce((n, f) => n + groups[f].length, 0)}{" "}
                entries
              </p>
            </article>
          );
        })}
      </div>
      <div className="page-dots mobile">
        {eras.waysIn.map((card, i) => (
          <button
            key={card.id}
            aria-label={card.title}
            aria-pressed={i === active}
            onClick={() => {
              const el = ref.current!;
              el.scrollTo({
                left:
                  (el.children[i] as HTMLElement).offsetLeft - el.offsetLeft,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          />
        ))}
      </div>
    </section>
  );
}
