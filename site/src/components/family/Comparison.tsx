"use client";

import { graph, sisters } from "../../lib/family-data";
import { destination } from "../../lib/family";
import type { Cousin, Sister } from "../../lib/family-schema";
import { useLink } from "../ui/Edition";
import { SectionHead } from "../ui/Library";
import { Citations, ScriptText } from "./Common";
import { Form, rowsFor } from "./Cheatsheet";

export function comparisonSources(c?: Cousin) {
  const p = c?.comparison;
  if (!p) return [];
  return [
    ...p.sources,
    ...p.notes.flatMap(([, , ids]) => ids),
    ...[sisters.find((s) => s.id === p.with), c].flatMap(
      (page) =>
        page?.cheatsheet.panels.find((panel) => panel.kind === "numbers")
          ?.sources ?? [],
    ),
    "bank-editorial",
  ];
}

function Counting({ s, c }: { s: Sister; c: Cousin }) {
  const a = s.cheatsheet.panels.find((p) => p.kind === "numbers");
  const b = c.cheatsheet.panels.find((p) => p.kind === "numbers");
  if (!a || !b) return null;
  const other = new Map(rowsFor(b).map((row) => [row.label, row.other]));
  const pairs = rowsFor(a).filter((row) => row.other && other.get(row.label));
  if (!pairs.length) return null;
  return (
    <article className="family-box family-flow counting">
      <h3 className="t-en-h3">Counting side by side</h3>
      <table className="compare-words" aria-label="Numbers in three languages">
        <thead>
          <tr>
            {["Bangla", s.name, graph.node(c.id).label].map((name) => (
              <th scope="col" key={name}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pairs.map((row) => (
            <tr key={row.label}>
              <th scope="row">
                <div className="number-label">
                  <span className="meta">{row.label}</span>
                  <Form cell={row.bn} bangla />
                </div>
              </th>
              <td>
                <Form cell={row.other} />
              </td>
              <td>
                <Form cell={other.get(row.label)!} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Citations ids={[...a.sources, ...b.sources, "bank-editorial"]} />
    </article>
  );
}

export function Comparison({
  c,
  fromSister = false,
}: {
  c: Cousin;
  fromSister?: boolean;
}) {
  const link = useLink(),
    p = c.comparison;
  if (!p) return null;
  const s = sisters.find((item) => item.id === p.with)!;
  const target = graph.node(fromSister ? c.id : s.id);
  return (
    <section
      className="family-section comparison"
      id={fromSister ? "comparison-" + c.id : "comparison"}
    >
      <SectionHead
        eyebrow={fromSister ? "04 · through " + s.name : "language comparison"}
        title={p.title}
      />
      <div className="family-pairs">
        <div className="family-flow">
          <article className="family-box family-flow">
            <h3 className="t-en-h3">Words across the border</h3>
            <p className="t-en-body text-ink-2">{p.intro}</p>
            <table
              className="compare-words regional"
              aria-label="Vocabulary by region"
            >
              <thead>
                <tr>
                  {p.headings.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.rows.map(([label, x, y]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{x}</td>
                    <td>{y}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Citations ids={p.sources} />
          </article>
          {p.notes.slice(0, 1).map(([title, body, refs]) => (
            <Observation key={title} title={title} body={body} refs={refs} />
          ))}
        </div>
        <Counting s={s} c={c} />
      </div>
      <div className="through-grid">
        {p.notes.slice(1).map(([title, body, refs]) => (
          <Observation key={title} title={title} body={body} refs={refs} />
        ))}
      </div>
      <a className="t-en-label" href={link(destination(target))}>
        Explore {target.label} →
      </a>
    </section>
  );
}

function Observation({
  title,
  body,
  refs,
}: {
  title: string;
  body: string;
  refs: string[];
}) {
  return (
    <article className="family-box family-flow">
      <h3 className="t-en-h3">{title}</h3>
      <p className="t-en-body text-ink-2">
        <ScriptText text={body} />
      </p>
      <Citations ids={refs} />
    </article>
  );
}
