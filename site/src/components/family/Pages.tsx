"use client";
import type { ReactNode } from "react";
import { Nav } from "../ui/Nav";
import { Footer } from "../sections/atlas/End";
import "../sections/atlas/wall.css";
import { Chip, SectionHead } from "../ui/Library";
import { useEdition, useLink } from "../ui/Edition";
import { graph, profile, nativeLatin } from "../../lib/family-data";
import { destination, ordinal } from "../../lib/family";
import type { Sister } from "../../lib/family-schema";
import { hasRows } from "../../lib/learning";
import {
  Native,
  GapRow,
  Citations,
  ScriptText,
  SourceList,
  Draft,
  DegreeChip,
} from "./Common";
import { Rating } from "./Hub";
import { Relationships } from "./Profiles";
import { EgoGraph } from "./Graphs";
import { Cheatsheet, CheatPanel, Form } from "./Cheatsheet";
import "./pages.css";

function Shell({ id, children }: { id: string; children: ReactNode }) {
  const link = useLink(),
    n = graph.node(id);
  return (
    <div className="wrap family">
      <Nav active="Family" />
      <main id="main">
        <nav className="crumbs meta" aria-label="Breadcrumb">
          <a href={link("family/")}>family network</a> /{" "}
          {n.group === "cousin" ? (
            <a href={link("family/#cousins")}>cousins</a>
          ) : (
            <a href={link("family/#sisters")}>sisters</a>
          )}{" "}
          / <a href={link("family/?select=" + id)}>{n.label.toLowerCase()}</a>
        </nav>
        {children}
      </main>
      <Footer />
    </div>
  );
}
function Differences({ s }: { s: Sister }) {
  return (
    <section className="family-section">
      <SectionHead
        eyebrow="01 · alike and different"
        title={"Bangla and " + s.name}
      />
      <div className="family-pairs">
        {[s.alike, s.different].map((items, i) => (
          <article className="family-box" key={i}>
            <div className="family-row">
              <span className="t-en-display text-ink-3">{i ? "≠" : "="}</span>
              <h3 className="t-en-h3">{i ? "Different" : "Alike"}</h3>
              <span className="meta">{items.length}</span>
            </div>
            {items.map(([title, body, refs]) => (
              <div className="difference" key={title}>
                <h4 className="t-en-h3">
                  <ScriptText text={title} />
                </h4>
                <p className="t-en-body text-ink-2">
                  <ScriptText text={body} assamese={s.id === "assamese"} />
                </p>
                <Citations ids={refs} />
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
const glyphs: Record<string, string> = {
  "glyph:syl-name": "ꠍꠤꠟꠐꠤ",
  "glyph:syl-ab": "ꠀꠛ",
  "glyph:syl-fani": "ꠙꠣꠘꠤ",
  "glyph:tirh-name": "𑒧𑒻𑒟𑒱𑒪𑒲",
};
function Scripts({ s }: { s: Sister }) {
  const ph = useEdition() === "latin";
  const banglaKeys: Record<string, string> = {
    র: "r",
    ক্ষ: "kṣa",
    বাজার: "bajar",
    নিলাম: "nilam",
    পানি: "pani",
  };
  const sisterKeys: Record<string, string> = {
    ৰ: "r",
    ৱ: "wa",
    ক্ষ: "kṣa",
    বজাৰ: "bozar",
    ବଜାର: "bôjarô",
    ନିଲାମ: "nilāma",
    ꠙꠣꠘꠤ: "fani",
  };
  return (
    <section className="family-section">
      <SectionHead eyebrow="02 · script" title={"From Bangla to " + s.name} />
      <div
        className="script-grid"
        style={
          { "--pair-columns": s.script.pairs.length } as React.CSSProperties
        }
      >
        {s.script.pairs.map(([label, bn, form]) => {
          const other = glyphs[form] ?? form,
            left = ph
              ? (banglaKeys[bn] ?? (bn === "—" ? bn : nativeLatin[s.id]))
              : bn,
            right =
              ph && s.native.script === "Beng" && other === s.native.text
                ? nativeLatin[s.id]
                : other;
          return (
            <div className="family-box script-pair" key={label}>
              <p className="meta">{label}</p>
              <div
                className={
                  Math.max(Array.from(left).length, Array.from(right).length) >
                  3
                    ? "pair small"
                    : "pair"
                }
              >
                <span>
                  <ScriptText text={left} />
                </span>
                <span className="t-en-h3 text-ink-3">→</span>
                <span>
                  <ScriptText text={right} assamese={s.id === "assamese"} />
                  {ph && right !== nativeLatin[s.id] && (
                    <small className="form-key ipa">
                      {sisterKeys[right] ?? nativeLatin[s.id]}
                    </small>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div>
        <p className="t-en-body text-ink-2">
          <ScriptText text={s.script.note} assamese={s.id === "assamese"} />
        </p>
        <Citations ids={s.script.sources} />
      </div>
    </section>
  );
}
function Shared({ s }: { s: Sister }) {
  const link = useLink();
  return (
    <section className="family-section">
      <SectionHead eyebrow="03 · shared words" title="Words on both sides" />
      {s.words.length ? (
        <div className="shared-grid">
          {s.words.map(
            ([bn, latin, meaning, other, translit, bankId, sources, note]) => (
              <article key={bn} className="family-box family-flow">
                <div className="family-row word-pair">
                  <Form cell={{ text: bn, latin }} bangla />
                  <span>→</span>
                  <Form
                    cell={{ text: glyphs[other] ?? other, latin: translit }}
                    assamese={s.id === "assamese"}
                  />
                </div>
                <h3 className="t-en-h3">{meaning}</h3>
                {note && (
                  <p className="t-en-small text-ink-2">
                    <ScriptText text={note} />
                  </p>
                )}
                {bankId ? (
                  <a className="t-en-label" href={link("word/" + bankId + "/")}>
                    In the bank →
                  </a>
                ) : (
                  <span className="meta">Not in the bank yet</span>
                )}
                <Citations ids={sources} />
              </article>
            ),
          )}
        </div>
      ) : (
        <div className="family-box well">No sourced word pairs yet</div>
      )}
    </section>
  );
}
function ThroughCard({ id, parent }: { id: string; parent: string }) {
  const n = graph.node(id),
    edge = graph.edge(parent, id),
    link = useLink(),
    next = graph.neighbours(id).filter((x) => graph.node(x).degree > n.degree);
  return (
    <article className="family-box family-flow">
      <div className="family-row">
        <DegreeChip degree={n.degree} />
        <span className="meta">{edge.kind}</span>
      </div>
      <h3 className="t-en-h2">
        <a href={link(destination(n))}>{n.label} →</a>
      </h3>
      <p className="t-en-small text-ink-2">
        <ScriptText text={edge.evidence} />
      </p>
      {next.length > 0 && (
        <div className="family-row t-mono-small">
          leads on to{" "}
          {next.map((x) => (
            <a key={x} href={link(destination(graph.node(x)))}>
              {graph.node(x).label}
            </a>
          ))}{" "}
          · {ordinal(n.degree + 1)}
        </div>
      )}
      <Citations ids={edge.sources} />
    </article>
  );
}
export function SisterPage({ sister: s }: { sister: Sister }) {
  const link = useLink(),
    ph = useEdition() === "latin",
    previous = graph.node(s.prev),
    next = graph.node(s.next);
  const refs = [
    ...s.sources,
    "unicode-indic",
    ...(s.id === "sylheti" ? ["unicode-nagri"] : []),
    ...s.words.flatMap((w) => w[6]),
    ...s.alike.flatMap((x) => x[2]),
    ...s.different.flatMap((x) => x[2]),
    ...s.cheatsheet.panels.flatMap((p) => p.sources),
    ...s.mutual.flatMap((n) => graph.edge(s.id, n).sources),
    ...s.connections.flatMap((n) => graph.edge(s.id, n).sources),
  ];
  return (
    <Shell id={s.id}>
      <header className="family-header">
        <div className="family-flow">
          <div className="family-row">
            <DegreeChip
              degree={graph.node(s.id).degree}
              active
              label={ordinal(graph.node(s.id).degree) + " degree · sister"}
            />
            <Chip tone="surface" label={s.iso} />
            <Draft status={s._status} />
          </div>
          <h1 className="native-hero">
            <Native id={s.id} paired={false} />
            {s.native.alt && (
              <span className="native-alt">
                <ScriptText text={s.native.alt.text} />
                {ph && " Maithili"}
              </span>
            )}
          </h1>
          <div className="family-row name-line">
            <h2 className="t-en-display">{s.name}</h2>
            {s.ipa && <span className="ipa">{s.ipa}</span>}
            {s.native.bn && (
              <span>
                <ScriptText text={ph ? nativeLatin[s.id] : s.native.bn} />
              </span>
            )}
            {s.aka && <span className="meta">{s.aka}</span>}
          </div>
          <p className="t-en-lead text-ink-2">{s.standfirst}</p>
          {s.callout && (
            <div className="family-box">
              <h3 className="t-en-h3">{s.callout[0]}</h3>
              <p className="t-en-small">{s.callout[1]}</p>
              <Citations ids={s.callout[2]} />
            </div>
          )}
          <dl className="profile-facts">
            {[
              ["spoken in", s.region],
              ["written in", s.scripts],
              ["closeness · editorial", <Rating key="rating" sister={s} />],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <dt className="t-mono-small text-ink-3">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <EgoGraph sisterId={s.id} />
      </header>
      <Cheatsheet sister={s} />
      <Differences s={s} />
      <Scripts s={s} />
      <Shared s={s} />
      <section className="family-section">
        <SectionHead
          eyebrow={"04 · through " + s.name}
          title={"Through " + s.name}
        />
        {s.connections.length ? (
          <div className="through-grid">
            {s.connections.map((id) => (
              <ThroughCard key={id} id={id} parent={s.id} />
            ))}
          </div>
        ) : (
          <div className="family-box well">
            No cousins mapped through {s.name} yet.
          </div>
        )}
      </section>
      <SourceList ids={refs} number="05 · " />
      <nav className="sister-paging" aria-label="Sister languages">
        <a href={link(destination(previous))}>← {previous.label}</a>
        <a href={link("family/")}>Family network</a>
        <a href={link(destination(next))}>{next.label} →</a>
      </nav>
    </Shell>
  );
}
export function CousinPage({ id }: { id: string }) {
  const link = useLink(),
    n = graph.node(id),
    c = profile(id),
    path = graph.shortestPath(id),
    parent = path.at(-2)!,
    edge = graph.edge(id, parent),
    siblings = graph.alsoThrough(id)[parent] ?? [];
  const panels = c?.cheatsheet.panels ?? [],
    gaps = c
      ? [
          ...c.cheatsheet.gaps,
          ...panels.filter((p) => !hasRows(p)).map((p) => p.title),
        ]
      : ["quick facts", "numbers", "pronouns", "survival phrases"];
  const refs = [
    ...(c?.sources ?? []),
    ...panels.flatMap((p) => p.sources),
    ...path.slice(1).flatMap((x, i) => graph.edge(path[i], x).sources),
    ...siblings.flatMap((x) => graph.edge(parent, x).sources),
  ];
  return (
    <Shell id={id}>
      <header className="family-header">
        <div className="family-flow">
          <div className="family-row">
            <DegreeChip
              degree={n.degree}
              active
              label={ordinal(n.degree) + " degree · cousin"}
            />
            {c?.iso && <Chip tone="surface" label={c.iso} />}
            <Draft status={c?._status} />
          </div>
          {c?.native && (
            <div className="native-hero">
              <ScriptText text={c.native.text} />
            </div>
          )}
          <div className="family-row name-line">
            <h1 className="t-en-display">{n.label}</h1>
            {c?.native && (
              <span className="meta">
                {c.native.latin} · “{c.native.gloss}”
              </span>
            )}
          </div>
          <p className="t-en-lead text-ink-2">
            <ScriptText text={c?.standfirst ?? edge.evidence} />
          </p>
          <p className="meta">{c?.family ?? n.family_name}</p>
        </div>
        <div className="family-box">
          <Relationships id={id} />
        </div>
      </header>
      <section className="family-section">
        <SectionHead eyebrow="cheatsheet" title={n.label + " at a glance"} />
        <div className="through-grid">
          {panels.filter(hasRows).map((p) => (
            <CheatPanel key={p.title} panel={p} name={n.label} />
          ))}
          {gaps.length > 0 && (
            <div className="family-box">
              <GapRow gaps={gaps} />
              <p className="t-en-small mt-4 text-ink-2">
                These sections will appear when there’s a source for each item.
              </p>
            </div>
          )}
        </div>
      </section>
      <section className="family-section">
        <SectionHead
          eyebrow="reached through"
          title={
            graph.node(parent).label +
            (siblings.length ? " and its other relatives" : "")
          }
        />
        <div className="through-grid">
          <ThroughCard id={parent} parent={path.at(-3)!} />
          {siblings.map((x) => (
            <ThroughCard key={x} id={x} parent={parent} />
          ))}
        </div>
      </section>
      <SourceList ids={refs} />
      <div className="text-center mt-20">
        <a className="t-en-label" href={link("family/")}>
          Back to the family network →
        </a>
      </div>
    </Shell>
  );
}
