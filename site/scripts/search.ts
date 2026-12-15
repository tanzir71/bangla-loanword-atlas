import { writeFileSync } from "node:fs";
import { buildIndex } from "../src/lib/search";
writeFileSync("public/search.json", JSON.stringify(buildIndex()));
