import { readdirSync, copyFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";

// Each neutral URL gets real, usable HTML, including for clients without JS.
for (const file of readdirSync("out/bn", { recursive: true })) {
  if (!file.endsWith("index.html")) continue;
  const destination = join("out", file);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join("out/bn", file), destination);
}
