import geo from "../../public/geo.json";
export { geo };
export type Variant = keyof typeof geo.maps;
export type Point = number[];
type Config = typeof geo.maps.desktop.cfg;
export function project(lat: number, lon: number, cfg: Config) {
  const scale = cfg.W / (cfg.lon1 - cfg.lon0);
  return [(lon - cfg.lon0) * scale, (cfg.lat0 - lat) * scale];
}
export function place(id: string, variant: Variant) {
  const [lat, lon] = geo.places[id as keyof typeof geo.places];
  return project(lat, lon, geo.maps[variant].cfg);
}
export function offset(points: Point[], d: number) {
  return points.map(([x, y], i) => {
    const a = points[i - 1] ?? points[i],
      b = points[i + 1] ?? points[i];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return [x - (dy / l) * d, y + (dx / l) * d];
  });
}
const format = (p: Point) => p.map((x) => x.toFixed(1)).join(" ");
export function smooth(points: Point[]) {
  let path = "M" + format(points[0]);
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i],
      c = points[i + 1],
      a = points[i - 1] ?? b,
      d = points[i + 2] ?? c;
    const c1 = b.map((x, j) => x + (c[j] - a[j]) / 6);
    const c2 = c.map((x, j) => x - (d[j] - b[j]) / 6);
    path += "C" + [c1, c2, c].map(format).join(" ");
  }
  return path;
}
const paths = new Map<Variant, { land: string; bengal: string }>();
export function maskToPaths(variant: Variant) {
  const cached = paths.get(variant);
  if (cached) return cached;
  const { cfg, mask, dotRatio, bengalBox: box } = geo.maps[variant];
  const size = ((mask.step * cfg.W) / (cfg.lon1 - cfg.lon0)) * dotRatio;
  const square =
    "h" +
    size.toFixed(2) +
    "v" +
    size.toFixed(2) +
    "h-" +
    size.toFixed(2) +
    "Z";
  const result = { land: "", bengal: "" };
  mask.rows.forEach((row, r) => {
    for (let i = 0; i < mask.cols; i++) {
      if (!(parseInt(row[i >> 2], 16) & (8 >> (i % 4)))) continue;
      const lat = cfg.lat0 - mask.step * (r + 0.5),
        lon = cfg.lon0 + mask.step * (i + 0.5);
      const bengal =
        lon >= box.lon[0] &&
        lon <= box.lon[1] &&
        lat >= box.lat[0] &&
        lat <= box.lat[1];
      result[bengal ? "bengal" : "land"] +=
        "M" + format(project(lat, lon, cfg).map((x) => x - size / 2)) + square;
    }
  });
  paths.set(variant, result);
  return result;
}
export function routeFor(family: string, variant: Variant) {
  const route = geo.routes[variant][family as "persian"];
  if (route || variant !== "crop-dom") return route;
  const points =
    family === "arabic"
      ? [
          geo.places.arabia,
          [28.8, 48.5],
          [31.6, 53.5],
          ...geo.waypoints.land_trunk,
        ]
      : [
          geo.places.samarkand,
          [35.5, 64.5],
          [32.4, 66.5],
          ...geo.waypoints.land_trunk.slice(2),
        ];
  return {
    d: smooth(points.map(([a, b]) => project(a, b, geo.maps[variant].cfg))),
    w: 5,
  };
}
