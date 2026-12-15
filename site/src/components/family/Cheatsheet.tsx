"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import reference from "../../../../content/family/bangla-reference.json";
import type { Cell, Panel, Sister } from "../../lib/family-schema";
import {
  hasRows,
  letters,
  panelGroup,
  placement,
  priority,
} from "../../lib/learning";
import { useEdition } from "../ui/Edition";
import { SectionHead } from "../ui/Library";
import { Citations, CopyAction, GapRow, ScriptText } from "./Common";
import "./learn.css";

type Row = { label: string; bn: Cell; other: Cell };
const toCell = (text: string | null) => (text ? { text } : null);
export function rowsFor(p: Panel): Row[] {
  switch (p.kind) {
    case "numbers":
      return p.rows.map((r) => ({
        label: String(r.n),
        bn: reference.numbers.find((n) => n.n === r.n) ?? null,
        other: r.sister,
      }));
    case "pronouns":
      return p.rows.map((r) => ({
        label: r.en,
        bn: reference.pronouns.find((n) => n.en === r.en) ?? null,
        other: r.sister,
      }));
    case "phrases":
      return p.rows.map((r) => ({
        label: r.en,
        bn: (reference.phrases as Record<string, Cell>)[r.en] ?? null,
        other: r.sister,
      }));
    case "compare":
      return p.rows.map((r) => ({
        label: r.en,
        bn: toCell(r.bangla),
        other: toCell(r.sister),
      }));
    case "table":
    case "vocab":
      return p.rows.map((r) => ({
        label: r.en,
        bn: r.bangla,
        other: r.sister,
      }));
    default:
      return [];
  }
}
export function Form({
  cell,
  bangla = false,
  assamese = false,
}: {
  cell: Cell;
  bangla?: boolean;
  assamese?: boolean;
}) {
  const ph = useEdition() === "latin";
  if (!cell) return <span className="gap-cell">not yet sourced</span>;
  if (ph && bangla && cell.latin)
    return (
      <span className="t-ph-word" lang="bn-Latn">
        {cell.latin}
      </span>
    );
  return (
    <span className="form-text">
      {cell.text && <ScriptText text={cell.text} assamese={assamese} />}
      {cell.latin && (
        <span className={cell.text ? "form-key ipa" : "ipa"}>{cell.latin}</span>
      )}
    </span>
  );
}
export function CheatTable({ rows, name }: { rows: Row[]; name: string }) {
  const stack = rows.some((r) => Array.from(r.label).length > 12);
  return (
    <div
      role="table"
      aria-label={"Bangla and " + name}
      className={"cheat-table" + (stack ? " long-labels" : "")}
    >
      <div role="row" className="cheat-head">
        <span role="columnheader">meaning</span>
        <span role="columnheader">bangla</span>
        <span role="columnheader">{name.toLowerCase()}</span>
      </div>
      {rows.map(({ label, bn, other }, i) => (
        <div className="cheat-row" role="row" key={i}>
          <div role="rowheader">
            <ScriptText text={label} />
          </div>
          <div role="cell">
            <Form cell={bn} bangla />
          </div>
          <div role="cell">
            <Form cell={other} assamese={name === "Assamese"} />
          </div>
        </div>
      ))}
    </div>
  );
}
function Notes({ panel: p, name }: { panel: Panel; name: string }) {
  const bangla = [
    "phrases",
    "pronouns",
    "numbers",
    "table",
    "vocab",
    "examples",
    "pattern",
  ].includes(p.kind);
  return (
    <>
      {p.note && (
        <p className="t-en-small text-ink-2">
          <ScriptText text={p.note} assamese={name === "Assamese"} />
        </p>
      )}
      <Citations ids={bangla ? [...p.sources, reference.source] : p.sources} />
    </>
  );
}
const phoneticExamples: Record<string, string> = {
  "পুনম ভাত খাচ্ছে": "Punom bhat khachchhe",
  "মিনা খুব চালাক": "Mina khub chalak",
  "করিম রহিমের চেয়ে লম্বা": "Korim Rohimer cheye lomba",
};
type PanelProps = { panel: Panel; name: string };
export function CheatPanel({ panel: p, name }: PanelProps) {
  const ph = useEdition() === "latin",
    as = name === "Assamese";
  if (!hasRows(p)) return null;
  const badge =
    p.badge ??
    (p.kind === "phrases"
      ? p.rows.length + " phrases"
      : p.kind === "pattern"
        ? "subject · object · verb"
        : "");
  return (
    <article className="cheat-panel family-box">
      <h3 className="t-mono-small">
        {p.title}
        {badge && <span className="text-ink-3"> · {badge}</span>}
      </h3>
      {p.kind === "facts" ? (
        <dl>
          {p.rows
            .filter((r) => p.sources.includes(r.source))
            .map((r, i) => (
              <div key={i}>
                <dt>{r.label}</dt>
                <dd>
                  <ScriptText text={r.value} assamese={as} />
                </dd>
              </div>
            ))}
        </dl>
      ) : p.kind === "rules" ? (
        p.rules.map((r, i) => (
          <div key={i}>
            <h4 className="t-en-label">
              <ScriptText text={r.rule} assamese={as} />
            </h4>
            <p className="t-en-small text-ink-2">
              <ScriptText text={r.detail} assamese={as} />
            </p>
          </div>
        ))
      ) : p.kind === "pattern" ? (
        <>
          <div className="family-row pattern">
            {p.words.map((r, i) => (
              <div key={i}>
                <Form cell={r} assamese={as} />
                <div className="t-mono-small text-ink-3">{r.gloss}</div>
              </div>
            ))}
          </div>
          <p>
            <ScriptText
              text={
                ph
                  ? p.equivalent
                      .replace("আমার নাম", "amar nam")
                      .replace("ମୋର ନାମ", "ମୋର ନାମ (mora nāma)")
                  : p.equivalent
              }
              assamese={as}
            />
          </p>
        </>
      ) : p.kind === "examples" ? (
        p.rows.map((r, i) => (
          <div key={i} className="example">
            <ScriptText text={r.nagri} />
            <p className="ipa">{r.latin}</p>
            <p>
              <ScriptText
                text={ph ? (phoneticExamples[r.bangla] ?? r.bangla) : r.bangla}
              />
            </p>
            <p className="t-en-small text-ink-3">{r.en}</p>
          </div>
        ))
      ) : (
        <CheatTable rows={rowsFor(p)} name={name} />
      )}
      <Notes panel={p} name={name} />
    </article>
  );
}
export function VocabStrip({ panel: p, name }: PanelProps) {
  const [all, set] = useState(false),
    rows = rowsFor(p);
  return (
    <article
      className={"family-box cheat-panel vocab" + (all ? " expanded" : "")}
    >
      <h3 className="t-mono-small">
        {p.title} · {rows.length}
      </h3>
      <div className="vocab-rows">
        {rows.map((r, i) => (
          <div key={i}>
            <span className="t-mono-small">{r.label}</span>
            <Form cell={r.bn} bangla />
            <Form cell={r.other} assamese={name === "Assamese"} />
          </div>
        ))}
      </div>
      {rows.length > 8 && !all && (
        <button
          type="button"
          className="learn-mobile t-en-label"
          onClick={() => set(true)}
        >
          Show all {rows.length} words →
        </button>
      )}
      <Notes panel={p} name={name} />
    </article>
  );
}
export function LetterChart({ sister: s }: { sister: Sister }) {
  const ph = useEdition() === "latin",
    mode = s.cheatsheet.letters.mode,
    chart = letters(s.id, mode);
  return (
    <article className="family-box cheat-panel letters">
      <h3 className="t-mono-small">
        {mode === "same" ? "writing system" : "letters, against Bangla"}
      </h3>
      <p className="t-en-small text-ink-2">
        {mode === "same"
          ? s.script.note
          : mode === "diff"
            ? "Assamese writes r and w differently and counts kṣa as a letter. Its vowels match Bangla’s."
            : mode === "nagri"
              ? "Sylheti Nagri has 27 consonants and five independent vowels."
              : ph
                ? s.name + " letters with their Latin keys."
                : s.name + " above, Bangla and the Latin key below."}
      </p>
      {Object.entries(chart).map(([group, tiles]) =>
        tiles.length ? (
          <div className="letter-group" aria-label={group} key={group}>
            {tiles.map(({ text, latin, bn, different }) => (
              <div key={text} className={different ? "inverse" : ""}>
                <span>
                  <ScriptText text={text} assamese={s.id === "assamese"} />
                </span>
                {!ph && <span lang="bn">{bn}</span>}
                <small>{latin}</small>
              </div>
            ))}
          </div>
        ) : null,
      )}
      <Citations
        ids={[
          ...s.script.sources,
          ...(s.id === "odia" ? ["odscript"] : []),
          "unicode-indic",
          ...(mode === "nagri" ? ["unicode-nagri"] : []),
        ]}
      />
    </article>
  );
}
export function AccordionRow({
  title,
  group,
  children,
  expanded = false,
}: {
  title: string;
  group: string;
  children: ReactNode;
  expanded?: boolean;
}) {
  const [open, toggle] = useState(expanded);
  return (
    <div className={"accordion-row" + (open ? " open" : "")}>
      <button
        className="accordion-toggle"
        type="button"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <span>
          {title} <span className="text-ink-3"> · {group}</span>
        </span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div className="accordion-content">{children}</div>
    </div>
  );
}
function Masonry({
  panels,
  sister,
  tab,
}: {
  panels: Panel[];
  sister: Sister;
  tab: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = ref.current!,
      items = Array.from(container.children) as HTMLElement[];
    let stopped = false;
    const measure = () => {
      if (stopped || !container.isConnected) return;
      if (window.innerWidth < 768) {
        container.removeAttribute("style");
        items.forEach((el) => el.removeAttribute("style"));
        return;
      }
      const cols = window.innerWidth >= 1200 ? 3 : 2,
        gap = 16,
        w = (container.clientWidth - gap * (cols - 1)) / cols;
      items.forEach((el) => {
        el.style.width = w + "px";
      });
      const { height, slots } = placement(
        items.map((el) => el.getBoundingClientRect().height),
        cols,
      );
      items.forEach((el, i) => {
        el.style.position = "absolute";
        el.style.left = slots[i].column * (w + gap) + "px";
        el.style.top = slots[i].top + "px";
      });
      container.style.height = height + "px";
    };
    const observer = new ResizeObserver(measure);
    document.fonts.ready.then(() => {
      if (!stopped) {
        measure();
        observer.observe(container);
        items.forEach((el) => observer.observe(el));
        window.addEventListener("resize", measure);
      }
    });
    return () => {
      stopped = true;
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sister, tab]);
  return (
    <div className="masonry" ref={ref}>
      {panels.map((p) => (
        <AccordionRow
          key={tab + p.title}
          title={p.title}
          group={panelGroup(p)}
          expanded={panelGroup(p) === tab}
        >
          <CheatPanel panel={p} name={sister.name} />
        </AccordionRow>
      ))}
    </div>
  );
}
function textVersion(root: HTMLElement) {
  const clone = root.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll("button,.learn-tabs,.learn-actions")
    .forEach((el) => el.remove());
  clone.querySelectorAll("a").forEach((a) => a.append(" (" + a.href + ")"));
  clone.querySelectorAll(".form-key").forEach((el) => el.prepend(" "));
  clone
    .querySelectorAll(
      ".cheat-row,.cheat-head,.vocab-rows>div,.letter-group>div",
    )
    .forEach((row) => {
      row.textContent = Array.from(row.children, (c) =>
        c.textContent?.trim(),
      ).join(" | ");
    });
  clone
    .querySelectorAll(
      "div,p,article,h2,h3,h4,dt,dd,a,.citation,.form-key,.chip",
    )
    .forEach((el) => el.append("\n"));
  return (clone.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}
export function Cheatsheet({ sister: s }: { sister: Sister }) {
  const [tab, setTab] = useState("Say it"),
    ref = useRef<HTMLElement>(null);
  const { panels, gaps } = s.cheatsheet,
    valid = panels.filter(hasRows),
    vocab = valid.find((p) => p.kind === "vocab");
  const ordered = valid
    .filter((p) => p !== vocab)
    .sort((a, b) => priority(a) - priority(b));
  return (
    <section ref={ref} className="family-section learn" id="cheatsheet">
      <div className="learn-header">
        <div>
          <SectionHead
            eyebrow="cheatsheet · learn it at a glance"
            title={s.name + " for Bangla speakers"}
          />
          <p className="t-en-small text-ink-2">
            Everything set against the Bangla you already know. Every panel
            names its source.
          </p>
        </div>
        <div className="family-actions learn-actions">
          <button onClick={() => window.print()}>Print</button>
          <CopyAction getText={() => textVersion(ref.current!)}>
            Copy as text
          </CopyAction>
          <button
            onClick={() => window.print()}
            title="Choose Save as PDF in the print dialog"
          >
            Download PDF
          </button>
        </div>
      </div>
      <div className="learn-tabs">
        {["Say it", "Read", "Grammar", "Words"].map((t) => (
          <button
            key={t}
            type="button"
            className={"chip " + (tab === t ? "ink" : "surface")}
            aria-pressed={tab === t}
            onClick={() => {
              setTab(t);
              if (ref.current!.getBoundingClientRect().top < 0)
                ref.current!.scrollIntoView();
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <Masonry panels={ordered} sister={s} tab={tab} />
      {vocab && (
        <AccordionRow
          key={"vocab" + tab}
          group="Words"
          title={vocab.title}
          expanded={tab === "Words"}
        >
          <VocabStrip panel={vocab} name={s.name} />
        </AccordionRow>
      )}
      <AccordionRow
        key={"letters" + tab}
        group="Read"
        title={
          s.cheatsheet.letters.mode === "same"
            ? "writing system"
            : "letters, against Bangla"
        }
        expanded={tab === "Read"}
      >
        <LetterChart sister={s} />
      </AccordionRow>
      <GapRow
        gaps={[
          ...gaps,
          ...panels.filter((p) => !hasRows(p)).map((p) => p.title),
        ]}
      />
    </section>
  );
}
