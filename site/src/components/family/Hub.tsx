"use client";
import { useEffect, useRef, useState } from "react";
import {
  graph,
  sisters,
  cousinNodes,
  profile,
  matchesLanguage,
  sisterCaption,
} from "../../lib/family-data";
import type { FamilyNode, Sister } from "../../lib/family-schema";
import { ordinal, destination, relation } from "../../lib/family";
import { useEdition, useLink } from "../ui/Edition";
import { Stat, SectionHead, Icon } from "../ui/Library";
import { Nav } from "../ui/Nav";
import { Footer } from "../sections/atlas/End";
import "../sections/atlas/wall.css";
import {
  Native,
  ClosenessMeter,
  Legend,
  DegreeChip,
  ScriptText,
  Citations,
} from "./Common";
import { DegreeGraph, color } from "./Graphs";
import { BottomSheet, ProfilePanel } from "./Profiles";
import "./hub.css";
const { connections, counts } = graph;
export function Rating({ sister: s }: { sister: Sister }) {
  return (
    <div className="rating">
      {"levels" in s.closeness &&
        s.closeness.levels.map(([label, value]) => (
          <ClosenessMeter key={label} level={value} label={label} />
        ))}
      <p className="t-en-small">{s.closeness.phrase}</p>
    </div>
  );
}
export function SisterCard({ sister: s }: { sister: Sister }) {
  const link = useLink(),
    ph = useEdition() === "latin",
    reach = s.connections.length + Object.values(s.beyond).flat().length;
  return (
    <a className="family-box sister-card" href={link("family/" + s.id + "/")}>
      <div>
        <div className="native-display">
          <Native id={s.id} />
        </div>
        <div className="family-row">
          <h3 className="t-en-h3">{sisterCaption(s, ph)}</h3>
          <span className="t-mono-small text-ink-3">{s.iso}</span>
        </div>
        <p className="t-en-small text-ink-2">{s.region}</p>
        <p className="t-mono-small text-ink-3">{s.scripts}</p>
      </div>
      <div>
        <p className="t-mono-small text-ink-3">
          {"levels" in s.closeness
            ? "closeness · editorial"
            : "spoken comprehension"}
        </p>
        <Rating sister={s} />
      </div>
      <div>
        <div className="t-en-label">Compare side by side →</div>
        <p className="t-mono-small text-ink-3">
          {reach === 1
            ? "Connects to " + graph.node(s.connections[0]).label
            : reach
              ? reach + " cousins through it"
              : "Persian is a mutual connection"}
        </p>
      </div>
    </a>
  );
}
function Sisters() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width:767px)"),
      update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const ref = useRef<HTMLDivElement>(null),
    [page, setPage] = useState(1);
  useEffect(() => {
    const el = ref.current!;
    function measure() {
      const cards = Array.from(
        el.querySelectorAll<HTMLElement>(".sister-card"),
      );
      for (const c of cards) c.style.minHeight = "";
      const max = Math.max(...cards.map((c) => c.scrollHeight));
      for (const c of cards) c.style.minHeight = max + "px";
    }
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (width !== entry.contentRect.width) {
        width = entry.contentRect.width;
        measure();
      }
    });
    observer.observe(el);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="family-section" id="sisters">
      <div className="split">
        <SectionHead
          eyebrow={(narrow ? "03" : "02") + " · sister languages"}
          title="Same root, different roads"
        />
        <a className="t-en-label hub-desktop" href="#compare">
          Compare all {sisters.length} →
        </a>
      </div>
      <div
        className="sister-grid"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPage(
            1 +
              Math.round(
                ((sisters.length - 1) * el.scrollLeft) /
                  Math.max(1, el.scrollWidth - el.clientWidth),
              ),
          );
        }}
      >
        {sisters.map((s) => (
          <SisterCard key={s.id} sister={s} />
        ))}
      </div>
      <p className="meta hub-mobile">
        {page} / {sisters.length} · swipe
      </p>
    </section>
  );
}
export function CousinCard({ cousin: n }: { cousin: FamilyNode }) {
  const link = useLink(),
    path = graph.shortestPath(n.id),
    parent = path.at(-2)!,
    e = graph.edge(n.id, parent);
  return (
    <a className="family-box cousin-card" href={link(destination(n))}>
      <div className="family-row">
        <DegreeChip degree={n.degree} />
        <span className="t-mono-small text-ink-3">
          via {graph.node(parent).label}
        </span>
      </div>
      <div>
        <h3 className="t-en-h2">{n.label}</h3>
        <p className="t-mono-small text-ink-3">
          {profile(n.id)?.family ?? n.family_name}
        </p>
      </div>
      <p className="t-en-small text-ink-2">
        <ScriptText text={e.evidence} />
      </p>
      <div className="t-mono-small">
        {path.map((x, i) => (i ? graph.node(x).label : "you")).join(" → ")}
      </div>
    </a>
  );
}
function Cousins() {
  const [all, setAll] = useState(false);
  const toggle = (
    <button
      type="button"
      className="t-en-label"
      aria-expanded={all}
      onClick={() => setAll(!all)}
    >
      {all ? "Show fewer" : "All " + cousinNodes.length + " cousins"} →
    </button>
  );
  return (
    <section id="cousins" className="family-section">
      <div className="split">
        <SectionHead
          eyebrow="04 · people you may know"
          title="Cousins you may not know"
        />
        <div className="hub-desktop">{toggle}</div>
      </div>
      <div className={"cousin-grid" + (all ? " all" : "")}>
        {(all ? cousinNodes : cousinNodes.slice(0, 5)).map((n) => (
          <CousinCard key={n.id} cousin={n} />
        ))}
      </div>
      <div className="hub-mobile">{toggle}</div>
    </section>
  );
}
function AtGlance() {
  const ph = useEdition() === "latin";
  return (
    <section className="family-section hub-desktop" id="compare">
      <SectionHead
        eyebrow="03 · at a glance"
        title="How close is each sister?"
      />
      <table className="family-table">
        <thead>
          <tr>
            {[
              "Language",
              "Primary region",
              "Writing system",
              "Closeness to standard Bangla · ratings are editorial",
            ].map((title) => (
              <th key={title} className="meta">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sisters.map((s) => (
            <tr key={s.id}>
              <th scope="row">
                <span className="t-en-h3">{sisterCaption(s, ph)}</span>{" "}
                <span className="text-ink-3">
                  <Native id={s.id} />
                </span>
              </th>
              <td>{s.region}</td>
              <td>{s.scripts}</td>
              <td>
                <Rating sister={s} />
                {!("levels" in s.closeness) && (
                  <Citations ids={[s.closeness.source]} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
function Method() {
  return (
    <section className="family-section">
      <SectionHead
        eyebrow="05 · how this map is drawn"
        title="Degrees, links and ratings"
      />
      <div className="method-grid">
        {[
          [
            "Degrees count steps",
            "A first-degree connection is a sister or a language that lent Bangla words. Second and third degree take one or two more steps from there. A short path measures connections, not similarity.",
          ],
          [
            "Every line is a claim",
            "Each link is a family tie, a borrowing or long contact. Pick a language to see the evidence and its sources. The shortest paths start at Bangla and can follow a line in either direction.",
          ],
          [
            "Ratings are editorial",
            "The five-dot ratings are editorial judgements from the project brief. For Chatgaiya we use a published description of spoken comprehension. Each profile lists its sources.",
          ],
        ].map(([title, body]) => (
          <div key={title}>
            <h3 className="t-en-h3">{title}</h3>
            <p className="t-en-body text-ink-2">{body}</p>
          </div>
        ))}
      </div>
      <div className="meta">
        {graph.nodes.length} languages · {graph.edges.length} sourced links
      </div>
    </section>
  );
}
export function Connections({ select }: { select: (id: string) => void }) {
  const [degree, setDegree] = useState(2),
    [all, setAll] = useState(false);
  return (
    <section id="connections" className="connection-list family-section">
      <SectionHead
        eyebrow="02 · your connections"
        title="Who you’re connected to"
      />
      <div className="family-row hub-mobile">
        {counts.map((count, i) => (
          <button
            className={"chip " + (degree === i + 1 ? "ink" : "surface")}
            key={i}
            aria-pressed={degree === i + 1}
            onClick={() => {
              setDegree(i + 1);
              setAll(false);
            }}
          >
            {ordinal(i + 1)} · {count}
          </button>
        ))}
      </div>
      <div className="list-rows">
        {connections.map((n) => {
          const parent = graph.shortestPath(n.id).at(-2)!,
            edge = graph.edge(n.id, parent),
            index = connections.filter((x) => x.degree === n.degree).indexOf(n);
          return (
            <button
              key={n.id}
              className={
                n.degree !== degree || (!all && index >= 6) ? "desktop-row" : ""
              }
              onClick={() => select(n.id)}
            >
              <i style={{ background: color(n) }} />
              <span>
                <strong>{n.label}</strong>
                <small className="t-mono-small">
                  via {graph.node(parent).label} ·{" "}
                  {relation(edge).split(" ·")[0]}
                </small>
              </span>
              <span className="meta">{ordinal(n.degree)}</span>
              <Icon name="arrow-right" />
            </button>
          );
        })}
      </div>
      {counts[degree - 1] > 6 && (
        <button className="hub-mobile t-en-label" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : "Show all " + counts[degree - 1]} →
        </button>
      )}
    </section>
  );
}
function Intro({ select }: { select: (id: string) => void }) {
  const ph = useEdition() === "latin";
  return (
    <div className="network-intro">
      <p className="meta">the family network · v2</p>
      <h1
        lang={ph ? "bn-Latn" : "bn"}
        className={ph ? "t-ph-hero" : "t-bn-hero"}
      >
        {ph ? "Banglar attiyo" : "বাংলার আত্মীয়"}
      </h1>
      <p className="t-en-lead text-ink-2">
        Explore Bangla’s relatives, one connection at a time. This map features{" "}
        {sisters.length} sister languages and{" "}
        {connections.filter((n) => n.group === "lender").length} languages that
        lent Bangla words. Follow their links to {cousinNodes.length} more.
      </p>
      <div className="degree-stats">
        {counts.map((count, i) => (
          <Stat key={i} label={ordinal(i + 1) + " degree"} value={count} />
        ))}
      </div>
      <div className="hub-desktop">
        <Legend />
        <p className="t-mono-small text-ink-3">
          rings = 1st, 2nd and 3rd degree · line colour = lender
        </p>
        <div className="family-box hint">
          <h2 className="t-en-label">Pick any language</h2>
          <p className="t-en-small text-ink-2">
            Its profile shows how you’re connected, one step at a time, with the
            evidence and source behind every link.
          </p>
          <button className="t-en-label" onClick={() => select("shan")}>
            Try Shan, three steps away →
          </button>
        </div>
      </div>
    </div>
  );
}
export function FamilyHub() {
  const [selected, set] = useState(""),
    [query, search] = useState(""),
    [degree, filter] = useState(0),
    [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width:767px)"),
      resize = () => setMobile(mq.matches);
    const sync = () => {
      const id = new URL(location.href).searchParams.get("select");
      set(connections.find((n) => n.id === id)?.id ?? "");
    };
    resize();
    sync();
    mq.addEventListener("change", resize);
    window.addEventListener("popstate", sync);
    return () => {
      mq.removeEventListener("change", resize);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  function select(id: string) {
    const url = new URL(location.href);
    if (id) url.searchParams.set("select", id);
    else url.searchParams.delete("select");
    if (url.href !== location.href) history.pushState(null, "", url);
    set(id);
    search("");
    if (id && !mobile && window.scrollY > 200) window.scrollTo(0, 0);
  }
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        if (query) search("");
        else if (selected) select("");
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  });
  const results = query.trim()
    ? connections.filter((n) => matchesLanguage(n, query))
    : [];
  return (
    <div className="wrap family">
      <Nav active="Family" />
      <main id="main">
        <div className={"network-hero" + (selected ? " has-profile" : "")}>
          {selected && !mobile ? (
            <ProfilePanel nodeId={selected} close={() => select("")} />
          ) : (
            <Intro select={select} />
          )}
          <div className="explorer">
            <div className="split explorer-toolbar">
              <div className="family-row">
                {[0, 1, 2, 3].map((d) => (
                  <button
                    key={d}
                    className={"chip " + (degree === d ? "ink" : "surface")}
                    aria-pressed={degree === d}
                    onClick={() => {
                      filter(d);
                      select("");
                    }}
                  >
                    {d ? ordinal(d) : "All " + connections.length}
                  </button>
                ))}
              </div>
              <div className="find-language">
                <label>
                  <Icon name="search" size={16} />
                  <input
                    type="search"
                    placeholder="Find a language"
                    aria-label="Find a language"
                    value={query}
                    onChange={(e) => {
                      if (selected) select("");
                      search(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && results.length)
                        select(results[0].id);
                    }}
                  />
                </label>
                {query.trim() && (
                  <div className="language-results">
                    {results.length ? (
                      results.map((n) => (
                        <button key={n.id} onClick={() => select(n.id)}>
                          {n.label}
                        </button>
                      ))
                    ) : (
                      <p role="status">No matching languages</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <DegreeGraph
              filter={{ degree, query }}
              selectedId={selected}
              onSelect={select}
            />
            <p className="meta hub-mobile">
              pinch to zoom · tap a dot for its profile
            </p>
          </div>
        </div>
        <Connections select={select} />
        <Sisters />
        <AtGlance />
        <Cousins />
        <Method />
      </main>
      <Footer />
      {selected && mobile && (
        <BottomSheet
          key={selected}
          nodeId={selected}
          close={() => select("")}
        />
      )}
    </div>
  );
}
