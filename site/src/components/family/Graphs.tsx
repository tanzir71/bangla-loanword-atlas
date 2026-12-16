"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  graph,
  sisters,
  nativeLatin,
  matchesLanguage,
} from "../../lib/family-data";
import { ordinal, relation, destination } from "../../lib/family";
import type { Edge, FamilyNode } from "../../lib/family-schema";
import { useEdition, useLink } from "../ui/Edition";
import { Legend, Citations } from "./Common";
import "./graph.css";
const ink = "var(--ink)",
  secondary = "var(--ink-2)",
  muted = "var(--ink-3)",
  paper = "var(--surface)",
  well = "var(--well)";
const ringColor = [
  paper,
  well,
  "color-mix(in srgb,var(--surface) 50%,var(--well))",
  paper,
];
export const color = (n: FamilyNode) =>
  n.family
    ? "var(--lang-" + n.family + ")"
    : n.degree < 2
      ? ink
      : n.degree === 2
        ? secondary
        : muted;
const radius = (n: FamilyNode) =>
  n.cluster
    ? 2.5
    : n.group === "self"
      ? 10
      : n.group === "sister"
        ? 7
        : n.group === "lender"
          ? 6
          : n.degree === 2
            ? 4.5
            : 3.5;
const dash = (e: Edge) =>
  e.kind === "borrowing" ? "5 4" : e.kind === "contact" ? "0.5 4" : undefined;
const anchors: Record<string, string> = {
  chatgaiya: "start",
  rohingya: "start",
  assamese: "start",
  portuguese: "bottom",
  kamrupi: "top",
  hajong: "top",
  goalpariya: "top",
  garo: "start",
  bodo: "start",
  dimasa: "start",
  khamti: "end",
  shan: "end",
  telugu: "end",
};
function direction(n: FamilyNode, x: number, y: number) {
  const cos = (x - 450) / Math.hypot(x - 450, y - 432);
  return (
    anchors[n.id] ??
    (cos > 0.34 ? "start" : cos < -0.34 ? "end" : y > 432 ? "bottom" : "top")
  );
}
const nativeLang: Record<string, string> = {
  chatgaiya: "bn",
  assamese: "as",
  rajbongshi: "bn",
  maithili: "mai",
  odia: "or",
  sylheti: "syl",
};
export function GraphLabel({
  node: n,
  x,
  y,
  anchor,
  ring,
  selected = false,
  preview = false,
  ego = false,
}: {
  node: FamilyNode;
  x: number;
  y: number;
  anchor: string;
  ring: number;
  selected?: boolean;
  preview?: boolean;
  ego?: boolean;
}) {
  const ph = useEdition() === "latin",
    r = radius(n) + (selected ? 12 : 5);
  const align = anchor === "start" || anchor === "end" ? anchor : "middle";
  const detail = !ego && !preview && !selected;
  const name = ph && n.nativeScript === "Beng" ? nativeLatin[n.id] : n.native;
  const tx = align === "middle" ? x : x + (align === "start" ? r : -r),
    ty = y + (anchor === "top" ? -r - 7 : anchor === "bottom" ? r + 8 : 0);
  const bg = selected ? ink : ego ? paper : ringColor[ring];
  return (
    <g
      transform={"translate(" + tx + " " + ty + ")"}
      className={"net-label" + (selected ? " chosen" : "")}
    >
      <rect
        data-knockout=""
        x={align === "start" ? -4 : align === "end" ? -72 : -36}
        y="-10"
        rx="4"
        width="72"
        height="20"
        fill={bg}
      />
      <text
        textAnchor={align}
        y="4"
        fontSize={preview ? 20 : ring === 3 ? 12 : 13}
        fontWeight={ring === 1 ? 500 : 400}
        fill={selected ? "var(--on-ink)" : ring === 3 ? secondary : ink}
      >
        {n.label}
        {selected ? (
          <tspan className="net-count"> {ordinal(n.degree)}</tspan>
        ) : detail && n.group === "sister" && name !== n.label ? (
          <tspan
            className="net-native"
            dx="3"
            lang={
              ph && n.nativeScript === "Beng" ? "bn-Latn" : nativeLang[n.id]
            }
            fill={muted}
          >
            {" "}
            {name}
          </tspan>
        ) : detail && n.entries ? (
          <tspan className="net-count" fill={muted}>
            {" "}
            {n.entries}
          </tspan>
        ) : null}
      </text>
    </g>
  );
}
function useKnockouts() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    function size() {
      svg
        ?.querySelectorAll<SVGRectElement>("[data-knockout]")
        .forEach((rect) => {
          const label = rect.nextElementSibling as SVGTextElement;
          const box = label.getBBox();
          if (!box.width) return;
          rect.setAttribute("x", String(box.x - 4));
          rect.setAttribute("y", String(box.y - 1));
          rect.setAttribute("width", String(box.width + 8));
          rect.setAttribute("height", String(box.height + 2));
        });
    }
    size();
    document.fonts.ready.then(size);
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  });
  return ref;
}
type GraphProps = {
  nodes?: FamilyNode[];
  edges?: Edge[];
  selectedId?: string;
  filter?: { degree?: number; relation?: Edge["kind"]; query?: string };
  onSelect?: (id: string) => void;
  preview?: boolean;
  compact?: boolean;
};
export function DegreeGraph({
  nodes = graph.nodes,
  edges = graph.edges,
  selectedId = "",
  filter = {},
  onSelect,
  preview = false,
  compact = false,
}: GraphProps) {
  const [hover, setHover] = useState(""),
    ref = useKnockouts(),
    uid = useId().replace(/:/g, ""),
    ph = useEdition() === "latin";
  const path = selectedId ? graph.shortestPath(selectedId) : [],
    highlight = new Set(path);
  const pos = graph.positions,
    cluster = nodes.filter((n) => n.cluster);
  const query = filter.query?.toLowerCase().trim();
  function matches(n: FamilyNode) {
    return (
      !n.degree ||
      ((!filter.degree || filter.degree === n.degree) &&
        (!filter.relation ||
          graph
            .neighbours(n.id)
            .some((p) => graph.edge(n.id, p).kind === filter.relation)) &&
        (!query || matchesLanguage(n, query)))
    );
  }
  const visible = (n: FamilyNode) =>
    n.id === hover || (selectedId ? highlight.has(n.id) : matches(n));
  function line(e: Edge, i: number) {
    const from = graph.node(e.source),
      to = graph.node(e.target),
      lender = from.cluster ? from : to.cluster ? to : null;
    const focus = e.source === selectedId || e.target === selectedId;
    if (e.mutual && !focus) return null;
    if (
      lender &&
      lender.id !== (cluster.find((n) => n.id === selectedId) ?? cluster[0]).id
    )
      return null;
    const active =
      highlight.has(e.source) &&
      highlight.has(e.target) &&
      Math.abs(path.indexOf(e.source) - path.indexOf(e.target)) === 1;
    const a = path.indexOf(e.source) > path.indexOf(e.target) ? to : from,
      b = a === from ? to : from;
    const coords = (n: FamilyNode) =>
      n.cluster && !active ? pos.fa : pos[n.id];
    const [x, y] = coords(a),
      [xx, yy] = coords(b);
    const colored = from.family ? from : to.family ? to : null;
    const opacity = active
      ? 1
      : e.mutual
        ? 0.9
        : ((
            selectedId
              ? false
              : lender
                ? cluster.some(matches)
                : (!!from.degree && matches(from)) ||
                  (!!to.degree && matches(to))
          )
            ? 1
            : 0.2) * (colored ? 0.7 : 0.55);
    const id = uid + "-draw-" + i;
    return (
      <g key={i} className="net-line" opacity={opacity}>
        {active && (
          <mask
            id={id}
            key={selectedId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="900"
            height="860"
          >
            <path
              className="draw-path"
              d={"M" + x + " " + y + "L" + xx + " " + yy}
              stroke="white"
              pathLength="1"
              strokeWidth="6"
            />
          </mask>
        )}
        <line
          x1={x}
          y1={y}
          x2={xx}
          y2={yy}
          stroke={active ? ink : colored ? color(colored) : muted}
          strokeWidth={active ? 2.25 : e.mutual ? 1.8 : 1.1}
          strokeLinecap="round"
          strokeDasharray={dash(e)}
          mask={active ? "url(#" + id + ")" : undefined}
        />
      </g>
    );
  }
  const hovered = hover ? graph.node(hover) : null,
    parent = hovered ? graph.shortestPath(hover).at(-2) : null;
  const ordered = [...nodes].sort((a, b) => a.degree - b.degree);
  return (
    <div
      className={
        "network" +
        (preview ? " preview" : "") +
        (compact ? " compact-graph" : "")
      }
    >
      <svg
        ref={ref}
        viewBox="0 0 900 860"
        role="img"
        aria-label={
          "Bangla’s network. " +
          graph.counts.join(", ") +
          " connections at degrees one, two and three. Solid lines show family, dashed lines borrowing, dotted lines contact."
        }
        onKeyDown={(e) => {
          if (e.key === "Escape") onSelect?.("");
        }}
      >
        {[424, 322, 206].map((r, i) => (
          <circle key={r} cx="450" cy="432" r={r} fill={ringColor[3 - i]} />
        ))}
        {edges.map(line)}
        {!preview &&
          [1, 2, 3].map((d) => (
            <text
              key={d}
              x="450"
              y={432 + [0, 191, 306, 407][d]}
              className="ring-name"
              fill={muted}
              textAnchor="middle"
            >
              {ordinal(d)} · {graph.counts[d - 1]}
            </text>
          ))}
        {!preview && (
          <text
            className="cluster-name"
            x="346"
            y="296"
            textAnchor="end"
            fill={secondary}
            opacity={cluster.some(visible) ? 1 : 0.3}
          >
            +{cluster.length} more lenders
          </text>
        )}
        {ordered
          .filter((n) => n.degree)
          .map((n) => {
            const [x, y] = pos[n.id],
              chosen = n.id === selectedId,
              onPath = highlight.has(n.id),
              r = radius(n) + (onPath ? 1.5 : 0);
            const show = (!n.cluster && (!preview || n.degree === 1)) || chosen;
            const ring = n.degree;
            return (
              <g
                key={n.id}
                className={
                  "net-dot net-" + n.group + (chosen ? " selected" : "")
                }
                data-node={n.id}
                onClick={() => onSelect?.(n.id)}
                onMouseEnter={() => !preview && setHover(n.id)}
                onMouseLeave={() => setHover("")}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={n.cluster ? 5 : 12}
                  fill="transparent"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  opacity={visible(n) ? 1 : 0.2}
                  fill={onPath ? ink : color(n)}
                />
                {chosen && (
                  <circle
                    cx={x}
                    cy={y}
                    r={radius(n) + 7}
                    stroke={ink}
                    strokeWidth="1.5"
                    fill="none"
                  />
                )}
                {show && (
                  <g opacity={visible(n) ? 1 : selectedId ? 0.3 : 0.2}>
                    <GraphLabel
                      node={n}
                      x={x}
                      y={y}
                      anchor={direction(n, x, y)}
                      ring={ring}
                      selected={chosen}
                      preview={preview}
                    />
                  </g>
                )}
              </g>
            );
          })}
        <g textAnchor="middle">
          <circle cx="450" cy="432" r="22" fill={ink} opacity=".08" />
          <circle cx="450" cy="432" r="10" fill={ink} />
          <text
            className="net-self"
            x="450"
            y="396"
            fontSize={preview ? 32 : 30}
            lang={ph ? "bn-Latn" : "bn"}
            fill={ink}
            stroke={well}
            strokeWidth="8"
            paintOrder="stroke"
          >
            {ph ? "Bangla" : "বাংলা"}
          </text>
          {!preview && (
            <>
              <rect x="432" y="458" width="36" height="21" rx="11" fill={ink} />
              <text className="net-count" x="450" y="472" fill={paper}>
                you
              </text>
            </>
          )}
        </g>
      </svg>

      {/* Keep controls outside the image role so assistive technology can expose them. */}
      {!preview &&
        ordered
          .filter((n) => n.degree)
          .map((n) => {
            const [x, y] = pos[n.id];
            return (
              <button
                key={n.id}
                type="button"
                className={"node-hit" + (n.cluster ? " small" : "")}
                data-select={n.id}
                aria-label={n.label}
                aria-pressed={selectedId === n.id}
                style={{ left: x / 9 + "%", top: y / 8.6 + "%" }}
                onClick={() => onSelect?.(n.id)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onSelect?.("");
                }}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover("")}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover("")}
              />
            );
          })}
      {hovered && parent && (
        <div
          className="net-tip"
          role="tooltip"
          style={{
            left: Math.min(78, Math.max(22, pos[hover][0] / 9)) + "%",
            top: pos[hover][1] / 8.6 + "%",
          }}
        >
          {hovered.label} · {relation(graph.edge(hover, parent)).split(" ·")[0]}{" "}
          via {graph.node(parent).label}
        </div>
      )}
    </div>
  );
}
export function EgoGraph({ sisterId }: { sisterId: string }) {
  const s = sisters.find((n) => n.id === sisterId)!,
    ref = useKnockouts(),
    link = useLink(),
    ph = useEdition() === "latin";
  const mutual = s.mutual[0],
    coords: Record<string, [number, number]> = {
      bangla: [56, 210],
      [s.id]: [236, 210],
      [mutual]: [146, 64],
    };
  s.connections.forEach((id, i) => {
    const y =
      s.connections.length === 1
        ? 210
        : 55 + (i * 310) / (s.connections.length - 1);
    coords[id] = [410, y];
    s.beyond[id]?.forEach((c, j) => {
      coords[c] = [
        562,
        y + (j - (s.beyond[id].length - 1) / 2) * 28 + (i === 3 ? -5 : 5),
      ];
    });
  });
  const evidence = graph.edge(s.id, mutual);
  return (
    <figure className="ego family-box">
      <div className="split meta">
        <span>its network</span>
        <span>you → {s.name} → cousins</span>
      </div>
      <svg
        ref={ref}
        viewBox="0 0 620 420"
        aria-label={"Connections through " + s.name}
      >
        {graph.edges.map((e, i) => {
          if (!coords[e.source] || !coords[e.target]) return null;
          const [x, y] = coords[e.source],
            [a, b] = coords[e.target],
            mid = (x + a) / 2;
          const d =
            "M" +
            x +
            " " +
            y +
            (a >= 410 && x < a
              ? "C" + mid + " " + y + " " + mid + " " + b + " "
              : "L") +
            a +
            " " +
            b;
          return (
            <path
              key={i}
              d={d}
              stroke={
                e.source === "persian" ? "var(--lang-persian)" : secondary
              }
              strokeDasharray={dash(e)}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
        {Object.entries(coords).map(([id, [x, y]]) => {
          const n = graph.node(id),
            self = id === "bangla",
            main = id === s.id;
          return (
            <a key={id} href={link(destination(n))}>
              {main && <circle cx={x} cy={y} r="22" fill={ink} opacity=".08" />}
              <circle
                cx={x}
                cy={y}
                r={main ? 11 : self ? 8 : radius(n)}
                fill={color(n)}
              />
              {self || main ? (
                <text
                  x={x}
                  y={y + 37}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="500"
                  lang={self && !ph ? "bn" : "en"}
                  fill={ink}
                >
                  {self && !ph ? "বাংলা" : n.label}
                </text>
              ) : (
                <GraphLabel
                  node={n}
                  x={x}
                  y={y}
                  anchor="start"
                  ring={n.degree}
                  ego
                />
              )}
              {self && (
                <>
                  <rect
                    x="38"
                    y="254"
                    width="36"
                    height="21"
                    rx="11"
                    fill={ink}
                  />
                  <text
                    x="56"
                    y="268"
                    textAnchor="middle"
                    fill={paper}
                    className="net-count"
                  >
                    you
                  </text>
                </>
              )}
            </a>
          );
        })}
        {!s.connections.length && (
          <text x="319" y="215" fontSize="16" fill={secondary}>
            No cousins mapped through {s.name} yet.
          </text>
        )}
      </svg>
      <Legend short />
      <figcaption className="t-en-small">
        Mutual connection: {graph.node(mutual).label}. {evidence.evidence}
        <Citations ids={evidence.sources} />
      </figcaption>
    </figure>
  );
}
