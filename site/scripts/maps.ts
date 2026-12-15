import { writeFileSync } from "node:fs";
import { geo, maskToPaths, type Variant } from "../src/lib/geo";
for (const key of Object.keys(geo.maps) as Variant[]) {
  const { W, H } = geo.maps[key].cfg;
  const { land, bengal } = maskToPaths(key);
  writeFileSync(
    "public/" + key + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      W +
      " " +
      H +
      '"><path fill="#CBC4B6" d="' +
      land +
      '"/><path fill="#171614" d="' +
      bengal +
      '"/></svg>',
  );
}
