import { it, expect } from "vitest";
import { search, buildIndex } from "../search";
const engine = buildIndex();
it.each(["nilam", "auction", "নিলাম", "leilao", "LEILÃO", "নি\u200cলাম"])(
  "finds nilam by %s",
  (q) => expect(search(engine, q)[0].id).toBe("w-nilam"),
);
