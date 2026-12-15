"use client";
import { useState, type ReactNode } from "react";
import {
  byBangla,
  copy,
  family,
  headline,
  index,
  journeyFor,
  languages,
  nextInFamily,
  phraseFamily,
  prevNextInTheme,
  relatedFor,
  routeName,
  sourceStatus,
} from "../../../lib/bank";
import type { Entry, Story } from "../../../lib/types";
import { sayIt, wordForm } from "../../../lib/script";
import { slug } from "../../../lib/paths";
import { Inline, Mixed, Word, useEdition, useLink } from "../../ui/Edition";
import { Nav, StickyBar } from "../../ui/Nav";
import {
  Chip,
  Gloss,
  Icon,
  JourneyStop,
  PhraseRow,
  SectionHead,
  SourceRow,
  WordCard,
} from "../../ui/Library";
import { BuilderCredit } from "../../ui/BuilderCredit";
import { Road } from "./Road";
import "./word.css";

type Props = { entry: Entry; story?: Story };
function EntryHeader({ entry: e, story }: Props) {
  const f = family(e),
    lang = languages[f],
    link = useLink(),
    s = useEdition(),
    [prev, next] = prevNextInTheme(e),
    journey = journeyFor(e, story);
  const word = wordForm(e, s);
  const length = Array.from(
    new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(word),
  ).length;
  const rest =
    story?.glossRest ?? e.meaning.split(";").slice(1).join("; ").trim();
  return (
    <>
      <div className="crumbs split desktop">
        <div className="meta">
          <a href={link()}>Atlas</a> /{" "}
          <a href={link("language/" + f + "/")}>{lang.label}</a> /{" "}
          <a href={link("theme/" + slug(e.theme) + "/")}>{e.theme}</a> /{" "}
          <Word entry={e} size="" />
        </div>
        <div className="flex gap-2">
          <Chip
            href={link("word/" + prev.id + "/")}
            label={
              <>
                Previous · <Word entry={prev} size="" />
              </>
            }
          />
          <Chip
            href={link("word/" + next.id + "/")}
            label={
              <>
                Next · <Word entry={next} size="" />
              </>
            }
          />
        </div>
      </div>
      <div className="entry-hero">
        <div className="entry-intro">
          <div className="chips">
            <Chip
              href={link("language/" + f + "/")}
              dot={f}
              label={<Mixed text={routeName(e)} />}
            />
            {[e.pos, e.type, e.tone, e.register].filter(Boolean).map((x) => (
              <Chip key={x} label={x} />
            ))}
            <Chip label={e.theme} href={link("theme/" + slug(e.theme) + "/")} />
            {e.tier === "pick" && <Chip label="song pick" tone="ink" />}
          </div>
          <h1 className={length > 12 ? "long" : length > 7 ? "medium" : ""}>
            <Word entry={e} size="headword" />
          </h1>
          <div className="pronounce">
            <Word entry={e} secondary size="title" />
            {e.sing && <span className="meta">{sayIt(e, s)}</span>}
          </div>
          <p className="t-en-display">
            <Mixed text={story?.glossHeadline ?? headline(e)} />
          </p>
          {rest && (
            <p className="mobile">
              <Mixed text={rest} />
            </p>
          )}
          {story?.summary && (
            <p className={"t-en-lead" + (story.glossRest ? " desktop" : "")}>
              <Inline text={story.summary} />
            </p>
          )}
        </div>
        <div className="journey">
          <h2 className="meta">the journey, oldest first</h2>
          <ol>
            {journey.map((stop, i) => (
              <JourneyStop
                key={i}
                stop={stop}
                entry={e}
                step={i + 1}
                last={i === journey.length - 1}
              />
            ))}
          </ol>
          {e.source.url ? (
            <a
              className="meta"
              href={e.source.url}
              target="_blank"
              rel="noreferrer"
            >
              origin{" "}
              {sourceStatus(e) === "partly" ? "partly sourced" : "sourced"}:{" "}
              {e.source.type
                .split("-")[0]
                .replace(/^./, (c) => c.toUpperCase())}{" "}
              <Icon name="external" size={14} />
            </a>
          ) : (
            <p className="meta">origin unverified</p>
          )}
        </div>
      </div>
    </>
  );
}

function PhraseFamily({ entry: e }: { entry: Entry }) {
  const [all, set] = useState(false),
    items = phraseFamily(e),
    link = useLink();
  if (e.kind === "phrase")
    return (
      <div className="chips built-on">
        {e.loanword?.map((bn) => {
          const word = byBangla.get(bn);
          return word ? (
            <Chip
              key={bn}
              label={<Word entry={word} />}
              href={link("word/" + word.id + "/")}
            />
          ) : (
            <Chip key={bn} label={<span lang="bn">{bn}</span>} />
          );
        })}
      </div>
    );
  return (
    <>
      {items.slice(0, all ? items.length : 5).map((p) => (
        <PhraseRow entry={p} key={p.id} />
      ))}
      {items.length > 5 && (
        <button
          className="chip well expand"
          aria-expanded={all}
          onClick={() => set(!all)}
        >
          {all ? "Show fewer" : "Show all " + items.length + " phrases"}
        </button>
      )}
    </>
  );
}
function Usage({ entry: e, story }: Props) {
  const phrase = story?.usage?.phrase;
  return (
    <>
      <div className={"usage" + (story?.glossRest && e.line ? " short" : "")}>
        <div className="surface">
          <h3 className="meta">meaning</h3>
          <p className="t-en-h3">
            <Mixed text={e.meaning} />
          </p>
          {e.literal && (
            <p>
              Literally, <Mixed text={e.literal} />
            </p>
          )}
          {story?.usage?.meaningLong && (
            <p>
              <Inline text={story.usage.meaningLong} />
            </p>
          )}
          {phrase && (
            <div>
              <Word
                entry={{ bn: phrase.bn, latin: phrase.translit }}
                size="title"
              />
              <div className="t-en-small">
                <Word
                  entry={{ bn: phrase.bn, latin: phrase.translit }}
                  size=""
                  secondary
                />{" "}
                · {phrase.gloss}
              </div>
            </div>
          )}
          {!e.line && e.note && (
            <p>
              <Mixed text={e.note} />
            </p>
          )}
        </div>
        {e.line && (
          <div className="ink lyric">
            <h3 className="meta">
              in a lyric{e.tier === "pick" && " · song pick"}
            </h3>
            {e.title && (
              <p className="t-en-h3">
                {e.title} (
                <span lang="bn-Latn">
                  {wordForm(e, "latin").replace(/^./, (c) => c.toUpperCase())}
                </span>
                )
              </p>
            )}
            <blockquote className="t-en-h2">“{e.line}”</blockquote>
            {e.sing && (
              <p className="meta">
                sing it as {e.sing} · {e.syllables} syllable
                {e.syllables === 1 ? "" : "s"}
              </p>
            )}
            {e.note && (
              <p className="t-en-small">
                <Mixed text={e.note} />
              </p>
            )}
          </div>
        )}
        {e.caution && (
          <div className="well">
            <h3 className="meta">handle with care</h3>
            <p>
              <Mixed text={e.caution} />
            </p>
          </div>
        )}
      </div>
      {(e.status !== "new" || e.twin || e.near_spent) && (
        <p className="meta after">
          <Mixed
            text={[
              e.status !== "new" ? e.status : "",
              e.twin ? "twin · " + e.twin : "",
              e.near_spent ? "near spent · " + e.near_spent : "",
            ]
              .filter(Boolean)
              .join("　")}
          />
        </p>
      )}
    </>
  );
}
function Nearby({ entry: e, story }: Props) {
  const r = relatedFor(e, story),
    [all, set] = useState(false);
  const cards = (items: Entry[]) =>
    items.map((x) => <WordCard key={x.id} entry={x} />);
  const route = r.sameRoute.filter((x) => !r.sameRoad.includes(x));
  if (r.nearby) return <div className="near-grid">{cards(r.nearby)}</div>;
  return (
    <>
      <div className="near-grid">
        {r.sameRoad.length > 0 && (
          <div className="card-group">
            <p className="meta">same road: from {languages[family(e)].label}</p>
            {cards(r.sameRoad)}
          </div>
        )}
        {route.length > 0 && (
          <div className="card-group">
            <p className="meta">same route</p>
            {cards(route.slice(0, all ? route.length : story ? 1 : 6))}
          </div>
        )}
        {r.sameTheme.length > 0 && (
          <div className="card-group">
            <p className="meta">same theme: {e.theme.toLowerCase()}</p>
            {cards(r.sameTheme)}
          </div>
        )}
      </div>
      {route.length > 6 && (
        <button
          className="chip well expand"
          aria-expanded={all}
          onClick={() => set(!all)}
        >
          {all
            ? "Show fewer"
            : "Show all " + route.length + " on the same route"}
        </button>
      )}
    </>
  );
}
function Sources({ entry: e, story }: Props) {
  const lang = languages[family(e)];
  const rows =
    story?.sources ??
    [
      ...(e.source.url
        ? [
            {
              title: e.source.type,
              detail: e.origin.form,
              usedFor:
                sourceStatus(e) === "partly" ? "partial origin" : "origin",
              url: e.source.url,
            },
          ]
        : []),
      ...(e.usage_source
        ? [{ title: "Idiom in use", usedFor: "usage", url: e.usage_source }]
        : []),
      ...lang.sources,
    ].map((s, i) => ({ ...s, n: i + 1 }));
  return (
    <>
      {e.source.type === "unverified" && (
        <p className="well caution">
          Origin unverified. The bank lists no source for this origin.
        </p>
      )}
      {e.source.missing && (
        <p>
          <Mixed text={"Unverified part · " + e.source.missing.join(", ")} />
        </p>
      )}
      {rows.map((row) => (
        <SourceRow key={row.n} {...row} />
      ))}
      <p className="meta after">
        origin: {sourceStatus(e)}
        {sourceStatus(e) === "partly" && " sourced"}　 meaning and caution:
        written for the bank　{" "}
        {story
          ? "story: " +
            (story.status === "draft"
              ? "drafted from sources 1 to " +
                story.sources.length +
                ", checked "
              : "reviewed ") +
            new Date(story.checked).toLocaleDateString("en-GB", {
              timeZone: "UTC",
              dateStyle: "medium",
            })
          : "language context: " + lang.status}
      </p>
    </>
  );
}
function NextCards({ entry: e }: { entry: Entry }) {
  const link = useLink(),
    next = prevNextInTheme(e)[1],
    related = nextInFamily(e);
  return (
    <div className="next-cards desktop">
      {[next, related].map(
        (x, i) =>
          x && (
            <a key={i} className="split" href={link("word/" + x.id + "/")}>
              <span>
                <span className="block meta">
                  {i
                    ? "next from " + languages[family(e)].label
                    : "next in " + e.theme.toLowerCase()}
                </span>
                <Word entry={x} size="display" />
                <span className="block t-en-small">
                  <Gloss entry={x} />
                </span>
              </span>
              <Icon name="arrow-right1" size={24} />
            </a>
          ),
      )}
    </div>
  );
}
export function EntryPage({ id, story }: { id: string; story?: Story }) {
  const e = index.get(id)!,
    props = { entry: e, story },
    titles = copy.stories[id as keyof typeof copy.stories];
  const sound = story?.soundAlignment,
    phrases = phraseFamily(e);
  let number = 0;
  function heading(name: string, title: ReactNode) {
    return (
      <SectionHead
        eyebrow={String(++number).padStart(2, "0") + " · " + name}
        title={title}
      />
    );
  }
  return (
    <div className="wrap entry-page">
      <Nav word active="" />
      <main id="main">
        <EntryHeader {...props} />
        <Road
          {...props}
          heading={heading("the road", titles?.road ?? "How it reached Bangla")}
        />
        {sound && (
          <section className="section">
            {heading("the sound", "How " + sound.from + " became " + sound.to)}
            <div className="sound surface">
              {sound.pairs.map((pair, i) => (
                <div key={i}>
                  <span lang="pt">{pair.a}</span>
                  <span className="meta">↓</span>
                  <span
                    className={pair.changed ? "text-lang-text-portuguese" : ""}
                  >
                    {pair.b}
                  </span>
                  <p className="meta">{pair.note}</p>
                </div>
              ))}
              <div>
                <Word entry={e} size="display" />
                <Word entry={e} size="" secondary />
              </div>
            </div>
            <p className="meta after">{sound.disclaimer}</p>
          </section>
        )}
        {(phrases.length > 0 || e.kind === "phrase") && (
          <section className="section">
            {heading(
              "the family",
              e.kind === "phrase" ? (
                "Built on"
              ) : (
                <>
                  {phrases.length}{" "}
                  {phrases.length === 1 ? "phrase uses" : "phrases use"}{" "}
                  <Word entry={e} size="" />
                </>
              ),
            )}
            <PhraseFamily entry={e} />
          </section>
        )}
        <section className="section">
          {heading("in use", titles?.use ?? "Meaning and usage")}
          <Usage {...props} />
        </section>
        {story?.cousins && (
          <section className="section">
            {heading(
              "cousins",
              titles && "cousins" in titles
                ? titles.cousins
                : "In other languages",
            )}
            <div className="cousins">
              {story.cousins.map((c) => (
                <div className="surface" key={c.lang}>
                  <p className="meta">{c.lang}</p>
                  <span
                    className="t-en-h2"
                    lang={c.script}
                    dir={c.dir ?? "ltr"}
                  >
                    {c.form}
                  </span>
                  <p className="t-en-small">{c.translit}</p>
                </div>
              ))}
            </div>
            {story.cousinsNote && (
              <p className="meta after">
                <Inline text={story.cousinsNote} />
              </p>
            )}
          </section>
        )}
        <section className="section">
          {heading(
            "nearby in the bank",
            titles && "nearby" in titles
              ? titles.nearby
              : "More words that came the same way",
          )}
          <Nearby {...props} />
        </section>
        <section className="section">
          {heading("sources", "Where this entry comes from")}
          <Sources {...props} />
        </section>
        <NextCards entry={e} />
      </main>
      <footer className="mt-12">
        <BuilderCredit />
      </footer>
      <StickyBar entry={e} />
    </div>
  );
}
