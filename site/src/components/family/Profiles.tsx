"use client";
import { Fragment, useRef, useState, useEffect } from "react";
import { graph, profile, sisters } from "../../lib/family-data";
import { destination, ordinal, relation } from "../../lib/family";
import { useLink } from "../ui/Edition";
import { Button, Chip } from "../ui/Library";
import {
  DegreeChip,
  Citations,
  Native,
  CopyAction,
  ScriptText,
} from "./Common";

export function PathStepper({ path }: { path: string[] }) {
  const link = useLink();
  return (
    <ol className="path-steps">
      {path.map((id, i) => {
        const n = graph.node(id),
          edge = i < path.length - 1 ? graph.edge(id, path[i + 1]) : null;
        return (
          <li key={id}>
            <div className="step-name">
              <a className="t-en-h3" href={link(destination(n))}>
                {i ? n.label : <Native id="bangla" />}
              </a>
              <span className="meta">
                {ordinal(n.degree)}
                {n.group === "sister" && " · sister"}
              </span>
            </div>
            {edge && (
              <div className="step-rail">
                <div className="t-mono-small">{relation(edge)}</div>
                <p className="t-en-small">
                  <ScriptText text={edge.evidence} />
                </p>
                <Citations ids={edge.sources} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
export function PathChips({ path }: { path: string[] }) {
  return (
    <div className="family-row">
      {path.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && (
            <span className="t-mono-small text-ink-3">
              {relation(graph.edge(path[i - 1], id)).split(" ·")[0]} →
            </span>
          )}
          <Chip
            tone={i === 0 || i === path.length - 1 ? "ink" : "well"}
            label={i ? graph.node(id).label : <Native id="bangla" />}
          />
        </Fragment>
      ))}
    </div>
  );
}
export function Summary({ id }: { id: string }) {
  const p = graph.shortestPath(id);
  const text =
    id === "shan"
      ? "Three steps out. Shan shares no words with Bangla in the bank. The link runs through Assamese and Tai Ahom."
      : (profile(id)?.standfirst ??
        sisters.find((s) => s.id === id)?.standfirst ??
        graph.edge(p.at(-2)!, id).evidence);
  return <ScriptText text={text} assamese={id === "assamese"} />;
}
export function Relationships({ id }: { id: string }) {
  const links = useLink(),
    mutuals = graph.mutuals(id),
    through = graph.alsoThrough(id),
    path = graph.shortestPath(id),
    first = graph.node(path[1]);
  return (
    <div className="relations">
      <div className="t-mono-small text-ink-3">
        how you’re connected · {path.length - 1}{" "}
        {path.length === 2 ? "step" : "steps"}
      </div>
      <PathStepper path={path} />
      {mutuals.length > 0 && (
        <>
          <p className="t-mono-small text-ink-3">
            mutual connections · {mutuals.length}
          </p>
          <div className="family-row">
            {mutuals.map((m) => (
              <Chip
                key={m}
                label={graph.node(m).label}
                href={links(destination(graph.node(m)))}
              />
            ))}
          </div>
        </>
      )}
      {Object.entries(through).map(([parent, ids]) => (
        <p key={parent} className="t-en-small">
          Also through {graph.node(parent).label}:{" "}
          {ids.map((x, i) => (
            <Fragment key={x}>
              {i ? ", " : ""}
              <a href={links(destination(graph.node(x)))}>
                {graph.node(x).label}
              </a>
            </Fragment>
          ))}
          .
        </p>
      ))}
      <div className="family-actions">
        <Button
          href={links(destination(first))}
          label={
            first.group === "sister"
              ? "Open the " + first.label + " comparison"
              : "Explore the " +
                (first.family === "other"
                  ? "other routes"
                  : first.label + " route")
          }
        />
      </div>
    </div>
  );
}
function CopyLink({ id, short = false }: { id: string; short?: boolean }) {
  const link = useLink();
  return (
    <CopyAction
      getText={() =>
        new URL(link("family/?select=" + id), location.origin).href
      }
    >
      {short ? "Copy link" : "Copy a link to this path"}
    </CopyAction>
  );
}
type Props = { nodeId: string; close: () => void };
export function ProfilePanel({ nodeId: id, close }: Props) {
  const n = graph.node(id),
    link = useLink();
  return (
    <section
      className="profile-panel family-box"
      aria-label={n.label + " profile"}
    >
      <div className="split">
        <DegreeChip degree={n.degree} label={ordinal(n.degree) + " degree"} />
        <button className="t-en-label" onClick={close}>
          Close
        </button>
      </div>
      <div>
        <h1 className="t-en-display">
          <a href={link(destination(n))}>{n.label}</a>
        </h1>
        <p className="meta">
          {profile(id)?.family ??
            n.family_name ??
            (n.group === "sister" ? "Eastern Indo-Aryan" : "Lender")}
        </p>
      </div>
      <div>
        <p className="t-en-body text-ink-2">
          <Summary id={id} />
        </p>
        {profile(id) && id !== "shan" && (
          <Citations
            ids={[
              ...profile(id)!.sources,
              ...graph.edge(id, graph.shortestPath(id).at(-2)!).sources,
            ]}
          />
        )}
      </div>
      <Relationships id={id} />
      <div className="family-actions">
        {n.group === "cousin" && (
          <a className="t-en-label" href={link(destination(n))}>
            Open profile →
          </a>
        )}
        <CopyLink id={id} />
      </div>
    </section>
  );
}
export function BottomSheet({ nodeId: id, close }: Props) {
  const n = graph.node(id),
    link = useLink(),
    [expanded, setExpanded] = useState(false),
    start = useRef(0),
    panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    panel.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, [id]);
  return (
    <section
      className="profile-sheet"
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label={n.label + " profile"}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        className="sheet-handle"
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse path" : "Expand path"}
        onClick={() => setExpanded(!expanded)}
        onPointerDown={(e) => {
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const diff = e.clientY - start.current;
          if (Math.abs(diff) > 22) {
            if (diff > 0 && !expanded) close();
            else setExpanded(diff < 0);
            start.current = -1;
          }
        }}
        onClickCapture={(e) => {
          if (start.current === -1) {
            e.stopPropagation();
            start.current = 0;
          }
        }}
      >
        <span />
      </button>
      <div className="split">
        <div className="family-row">
          <h2 className="t-en-h2">{n.label}</h2>
          <DegreeChip degree={n.degree} label={ordinal(n.degree) + " degree"} />
        </div>
        <button className="t-en-label" onClick={close}>
          Close
        </button>
      </div>
      <p className="t-en-small text-ink-2">
        {id === "shan" ? (
          "Three steps out. The link runs through Assamese and Tai Ahom."
        ) : (
          <Summary id={id} />
        )}
      </p>
      {expanded ? (
        <Relationships id={id} />
      ) : (
        <>
          <PathChips path={graph.shortestPath(id)} />
          <button
            className="t-en-small text-ink-3"
            onClick={() => setExpanded(true)}
          >
            Show evidence and sources for each step ↑
          </button>
        </>
      )}
      <div className="family-actions">
        <Button label="Open profile" href={link(destination(n))} />
        <CopyLink id={id} short />
      </div>
    </section>
  );
}
