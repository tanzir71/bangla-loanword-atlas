import { it, expect } from "vitest";
import { geo, maskToPaths, smooth, project } from "../geo";
it("projects the Persian route to within half a map unit", () => {
  const pts = [geo.places.isfahan, ...geo.waypoints.land_trunk].map(([a, b]) =>
    project(a, b, geo.maps.desktop.cfg),
  );
  const coords = (d: string) => d.match(/[\d.]+/g)!.map(Number);
  const expected = coords(geo.routes.desktop.persian.d);
  const actual = coords(smooth(pts));
  expect(actual).toHaveLength(expected.length);
  expect(
    Math.max(...actual.map((n, i) => Math.abs(n - expected[i]))),
  ).toBeLessThan(0.5);
  expect(maskToPaths("desktop").bengal).toContain("M");
});
