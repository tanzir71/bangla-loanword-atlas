"use client";
import { useState } from "react";
import {
  geo,
  routeFor,
  place,
  project,
  smooth,
  type Variant,
} from "../../lib/geo";
import { base } from "../../lib/paths";
import {
  groups,
  languages,
  viaPersian,
  otherOrigins,
  wallOrder,
} from "../../lib/bank";
import { type Family, type Story, type Entry } from "../../lib/types";
import { useEdition, Word, useLink } from "./Edition";
import "./map.css";

const order: Family[] = [
  "portuguese",
  "english",
  "dutch",
  "persian",
  "arabic",
  "turkic",
];
const positions: Record<string, number[]> = {
  persian: [318, 104],
  arabic: [268, 196],
  turkic: [478, 84],
  portuguese: [4, 82],
  english: [36, 14],
  dutch: [182, 40],
  Japanese: [754, 97],
  Chinese: [688, 212],
  Malay: [640, 292],
  Greek: [232, 128],
};
const mobile: Record<string, number[]> = {
  persian: [132, 36],
  arabic: [118, 84],
  portuguese: [24, 2],
};
const pinLabels: Record<string, number[]> = {
  arabia: [300, 198],
  lisbon: [6, 72],
  chittagong: [596, 170],
  hooghly: [424, 118],
  delhi: [418, 128],
  ahmedabad: [372, 232],
  pune: [392, 262],
  malacca: [644, 292],
};
const crop: Record<string, number[]> = {
  isfahan: [40, 24],
  delhi: [196, 92],
  gaur: [262, 118],
};
export const fill = (f: Family) => "var(--lang-" + f + ")";
export const ink = (f: Family) => "var(--lang-text-" + f + ")";
export function Dot({ family }: { family?: Family | null }) {
  return (
    <i
      aria-hidden="true"
      className="dot"
      style={{ background: family ? fill(family) : "var(--ink)" }}
    />
  );
}
export function FamilyTip({ family: f }: { family: Family }) {
  return (
    <span className="family-tip" role="tooltip">
      {languages[f].label} · {groups[f].length}{" "}
      <span className="t-mono-small">{languages[f].era?.label}</span>
      <br />
      {wallOrder(groups[f])
        .slice(0, 3)
        .map((e) => (
          <span key={e.id}>
            <Word entry={e} />{" "}
          </span>
        ))}
    </span>
  );
}
type Props = {
  variant: Variant;
  highlight?: Family;
  entry?: Entry;
  story?: Story;
  activeLeg?: string | null;
  indicator?: string;
  onSelect?: (f: Family) => void;
};
export function ArrivalMap({
  variant,
  highlight,
  entry,
  story,
  activeLeg,
  indicator,
  onSelect,
}: Props) {
  const { W, H } = geo.maps[variant].cfg;
  const small = variant !== "desktop",
    atlas = !highlight,
    script = useEdition(),
    link = useLink();
  const [focus, setFocus] = useState<Family | null>(null);
  const [drawn, setDrawn] = useState<string[]>([]);
  const pos = ([x, y]: number[]) => ({
    left: (x / W) * 100 + "%",
    top: (y / H) * 100 + "%",
  });
  const dim = (f: Family) => (focus && focus !== f ? 0.25 : 1);
  const behavior = (f: Family) => ({
    onMouseEnter: () => setFocus(f),
    onMouseLeave: () => setFocus(null),
    onFocus: () => setFocus(f),
    onBlur: () => setFocus(null),
    onClick: () => onSelect?.(f),
  });
  const visible = highlight ? [highlight] : order;
  const legs = story?.mapLegs;
  const lines = legs
    ? Object.entries(legs).map(([id, leg]) => {
        const saved = geo.routes["story-nilam"][id as "leg1" | "leg2"];
        const points = leg.waypoints;
        const d = Array.isArray(points)
          ? smooth(points.map(([a, b]) => project(a, b, geo.maps[variant].cfg)))
          : routeFor(leg.family, variant).d;
        return {
          id,
          f: leg.family,
          ...(variant === "desktop" && leg.precomputed && saved
            ? saved
            : { d, w: small ? 2.5 : 5 }),
        };
      })
    : visible
        .filter((f) => f !== "other")
        .map((f) => ({ id: f, f, ...routeFor(f, variant) }));
  const custom = story?.mapPins ?? story?.map?.pins;
  const other = entry ? otherOrigins[entry.origin.root] : null;
  const places =
    custom?.map((p) => p.place) ??
    (other
      ? [other]
      : [
          ...visible.map((f) => languages[f].map.origin),
          ...(atlas
            ? [
                "gaur",
                "hooghly",
                "chittagong",
                "tokyo",
                "guangzhou",
                "malacca",
                "athens",
                "rome",
                "paris",
                "madrid",
                "mumbai",
                "ahmedabad",
              ]
            : [languages[highlight!].map.terminus]),
        ].filter((p): p is string => !!p));
  const cousins =
    activeLeg === "cousins"
      ? (story?.cousins?.filter((c) => c.place) ?? [])
      : [];
  const labelMap = small ? mobile : positions;
  const showTip = focus && atlas;
  return (
    <div
      className={"arrival " + variant}
      style={{ aspectRatio: W + "/" + H }}
      role="group"
      aria-label="Routes into Bangla. Lines trace the journeys to Bengal."
    >
      <svg
        viewBox={"0 0 " + W + " " + H}
        width="100%"
        height="100%"
        aria-label="Arrival map"
      >
        <image href={base + "/" + variant + ".svg"} width={W} height={H} />
        {lines.map(({ id, f, d, w }) => {
          const active = id === activeLeg,
            draw = legs && active && !drawn.includes(id);
          const path = (
            <path
              d={d}
              fill="none"
              stroke={fill(f)}
              strokeWidth={w}
              strokeLinecap="round"
              opacity={legs && !active ? 0.35 : dim(f)}
              className={draw ? "draw" : undefined}
              pathLength={1}
              onAnimationEnd={() => setDrawn((prev) => [...prev, id])}
            />
          );
          return atlas ? (
            <a
              key={id}
              href={"#wall-" + f}
              aria-label={languages[f].label + " route"}
              {...behavior(f)}
            >
              <path
                d={d}
                stroke="transparent"
                strokeWidth={Math.max(w, small ? 8 : 12)}
                fill="none"
              />
              {path}
            </a>
          ) : (
            <g key={id}>{path}</g>
          );
        })}
        {[...places, ...cousins.map((c) => c.place!)].map((p) => {
          const [x, y] = place(p, variant),
            f = order.find((f) => languages[f].map.origin === p);
          const end = ["gaur", "hooghly", "chittagong", "calcutta"].includes(p);
          return (
            <circle
              pointerEvents="none"
              key={p}
              cx={x}
              cy={y}
              r={(f ? 5.5 : 3.5) * (small ? 0.68 : 1)}
              fill={end ? "var(--ink)" : fill(f ?? "other")}
              opacity={f ? dim(f) : 1}
            />
          );
        })}
      </svg>
      {atlas && (
        <>
          {Object.entries(labelMap).map(([key, position]) => {
            const f = order.find((f) => f === key) ?? "other",
              n =
                f === "other"
                  ? groups.other.filter((e) => e.origin.root === key).length
                  : groups[f].length;
            return (
              <a
                key={key}
                href={"#wall-" + f}
                className={"map-label " + (f === "other" ? "far" : "")}
                style={{ ...pos(position), opacity: dim(f) }}
                {...behavior(f)}
                aria-label={small ? languages[f].label + " " + n : undefined}
              >
                {f !== "other" && <Dot family={f} />}
                {!small && (f === "other" ? key : languages[f].label)}
                <span className="map-meta">
                  {n}
                  {!small &&
                    f === "arabic" &&
                    " · " +
                      groups[f].filter(viaPersian).length +
                      " via Persian"}
                </span>
              </a>
            );
          })}
          <div className="map-dest" style={pos(small ? [252, 62] : [598, 146])}>
            {script === "bn" ? <span lang="bn">বাংলা</span> : "Bangla"}
            {!small && (
              <div className="map-meta">Gaur · Hooghly · Chittagong</div>
            )}
          </div>
          {!small && (
            <>
              {(["persian", "portuguese"] as const).map((f) => (
                <span
                  key={f}
                  style={pos(f === "persian" ? [402, 214] : [96, 404])}
                  className="map-caption map-meta"
                >
                  {languages[f].roadLabel}
                </span>
              ))}
            </>
          )}
          {showTip && (
            <div
              className="tip-position"
              style={pos(labelMap[focus] ?? [W * 0.48, H * 0.39])}
            >
              <FamilyTip family={focus} />
            </div>
          )}
        </>
      )}
      {custom?.map((pin) => {
        if (small && !pin.form && !pin.label) return null;
        const [x, y] = place(pin.place, variant);
        const location =
          variant === "crop-dom"
            ? crop[pin.place]
            : variant === "desktop"
              ? pinLabels[pin.place]
              : undefined;
        return (
          <div
            key={pin.place}
            className="map-pin"
            style={pos(
              location ?? [Math.min(x + 4, W * 0.69), Math.max(y - 30, 0)],
            )}
          >
            {pin.label}{" "}
            {pin.form && (
              <b
                lang={
                  pin.script === "bn" && script === "latin"
                    ? "bn-Latn"
                    : (pin.script ??
                      (pin.place === "lisbon" ? "pt" : undefined))
                }
                dir={pin.script === "ar" || pin.script === "fa" ? "rtl" : "ltr"}
              >
                {pin.script === "bn" && entry ? (
                  <Word entry={entry} size="" />
                ) : (
                  pin.form
                )}
              </b>
            )}
            {!small && pin.note && <div>{pin.note}</div>}
          </div>
        );
      })}
      {cousins.map((c) => (
        <div
          className="map-pin cousin"
          key={c.lang}
          style={pos(pinLabels[c.place!] ?? place(c.place!, variant))}
        >
          <b lang={c.script}>{c.form}</b> {c.lang}
        </div>
      ))}
      {highlight &&
        !custom &&
        places.map((p, i) => {
          const [x, y] = place(p, variant);
          return (
            <a
              key={p}
              className="map-pin"
              href={link("language/" + highlight + "/")}
              style={pos([
                Math.max(0, Math.min(x - 18, W - (small ? 96 : 132))),
                Math.max(0, y - (small ? 30 : 40)),
              ])}
            >
              {i === 0 ? (
                other ? (
                  entry?.origin.root
                ) : (
                  languages[highlight].map.originLabel
                )
              ) : script === "bn" ? (
                <span lang="bn">বাংলা</span>
              ) : (
                "Bangla"
              )}
            </a>
          );
        })}
      {indicator && <span className="indicator t-mono-small">{indicator}</span>}
      <table className="sr-only">
        <caption>Language routes</caption>
        <thead>
          <tr>
            <th>Family</th>
            <th>Entries</th>
            <th>Era</th>
          </tr>
        </thead>
        <tbody>
          {(atlas
            ? [...order, "other" as const]
            : [...new Set(lines.length ? lines.map((l) => l.f) : visible)]
          ).map((f) => (
            <tr key={f}>
              <th>{languages[f].label}</th>
              <td>{groups[f].length}</td>
              <td>{languages[f].era?.label ?? languages[f].roadLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
