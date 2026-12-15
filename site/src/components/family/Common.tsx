"use client";
import { type ReactNode, useState } from "react";
import { renderInline } from "../../lib/script";
import { repo } from "../../lib/paths";
import { ordinal } from "../../lib/family";
import { nativeLatin, sources, graph } from "../../lib/family-data";
import { useEdition } from "../ui/Edition";
import { Chip, SectionHead } from "../ui/Library";
import "./family.css";

import { scriptRuns } from "../../lib/script-runs";
export function ScriptText({
  text,
  assamese = false,
}: {
  text: string;
  assamese?: boolean;
}) {
  const edition = useEdition();
  return (
    <>
      {scriptRuns(renderInline(text, edition), assamese).map((r, i) =>
        r.lang ? (
          <span
            key={i}
            lang={r.lang}
            className={
              r.text.codePointAt(0)! >= 0x11480 ? "tirhuta" : undefined
            }
          >
            {r.text}
          </span>
        ) : /[\u0100-\u02FF\u0300-\u036f\u1e00-\u1eff]/u.test(r.text) ? (
          <span key={i} className="ipa">
            {r.text}
          </span>
        ) : (
          r.text
        ),
      )}
    </>
  );
}
export function Native({
  id,
  paired = true,
}: {
  id: string;
  paired?: boolean;
}) {
  const n = graph.node(id),
    ph = useEdition() === "latin",
    latin = nativeLatin[id];
  if (ph && n.nativeScript === "Beng")
    return <span lang="bn-Latn">{latin}</span>;
  return (
    <>
      <ScriptText text={n.native ?? n.label} assamese={id === "assamese"} />
      {paired && ph && latin && <span className="native-key"> {latin}</span>}
    </>
  );
}
export function DegreeChip({
  degree,
  label,
  active,
}: {
  degree: number;
  label?: string;
  active?: boolean;
}) {
  return (
    <Chip
      tone={degree === 3 || active ? "ink" : "well"}
      label={label ?? ordinal(degree)}
    />
  );
}
export function ClosenessMeter({
  level,
  label,
}: {
  level: number;
  label?: string;
}) {
  return (
    <div
      className="closeness"
      aria-label={
        "Editorial closeness " + level + " of 5" + (label ? " " + label : "")
      }
      role="img"
    >
      <span>
        {[0, 1, 2, 3, 4].map((i) => (
          <i
            key={i}
            style={{
              background:
                level >= i + 1
                  ? "var(--ink)"
                  : level > i
                    ? "color-mix(in srgb,var(--ink) 40%,transparent)"
                    : "var(--line)",
            }}
          />
        ))}
      </span>
      {label && <small>{label}</small>}
    </div>
  );
}
export function GapRow({ gaps }: { gaps: string[] }) {
  return gaps.length ? (
    <div className="family-row gaps">
      <span className="meta">not yet sourced:</span>
      {gaps.map((g) => (
        <Chip key={g} label={g} />
      ))}
    </div>
  ) : null;
}
export function Citation({ id }: { id: string }) {
  const s = sources[id];
  if (!s) return null;
  return s.url ? (
    <a
      className="citation"
      href={s.url === "data/bank.json" ? repo + "/blob/main/" + s.url : s.url}
    >
      ↗ <ScriptText text={s.title} />
    </a>
  ) : (
    <span className="citation">
      {s.title.replace("Editorial · ", "")} · editorial
    </span>
  );
}
export function Citations({ ids }: { ids: string[] }) {
  return (
    <div className="citations">
      {Array.from(new Set(ids)).map((k) => (
        <Citation key={k} id={k} />
      ))}
    </div>
  );
}
export function SourceList({
  ids,
  number = "",
}: {
  ids: string[];
  number?: string;
}) {
  return (
    <section className="family-section">
      <SectionHead eyebrow={number + "sources"} title="Where this comes from" />
      <ol className="family-sources">
        {Array.from(new Set(ids)).map((id, i) => (
          <li key={id}>
            <span className="meta">{String(i + 1).padStart(2, "0")}</span>
            <Citation id={id} />
          </li>
        ))}
      </ol>
    </section>
  );
}
export function CopyAction({
  children,
  getText,
}: {
  children: ReactNode;
  getText: () => string;
}) {
  const [copied, set] = useState(false);
  return (
    <button
      className="t-en-label"
      aria-live="polite"
      onClick={async () => {
        const text = getText();
        try {
          await navigator.clipboard.writeText(text);
          set(true);
          setTimeout(() => set(false), 2000);
        } catch {
          window.prompt("Copy this text", text);
        }
      }}
    >
      {copied ? "Copied" : children}
    </button>
  );
}
export function Draft({ status }: { status?: string }) {
  return process.env.NODE_ENV === "development" &&
    status?.startsWith("draft") ? (
    <Chip label="draft" />
  ) : null;
}
export function Legend({ short = false }: { short?: boolean }) {
  return (
    <div className={"meta family-legend" + (short ? " short" : "")}>
      {[
        "family · same ancestor",
        "borrowed · words moved across",
        "contact · long-time neighbours",
      ].map((l, i) => (
        <span key={l}>
          <svg width="36" height="8" aria-hidden="true">
            <path
              d="M0 4H36"
              stroke="currentColor"
              strokeLinecap="round"
              strokeDasharray={["", "5 4", "0.5 4"][i]}
            />
          </svg>
          {short ? l.split(" ·")[0] : l}
        </span>
      ))}
    </div>
  );
}
