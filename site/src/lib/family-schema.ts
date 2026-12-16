import { z } from "zod";
import { families } from "./types";
const text = z.string().trim().min(1),
  id = text.regex(/^[a-z0-9-]+$/);
const refs = z.array(text).min(1);
const degree = z.number().int().min(0).max(3);
export const sourceSchema = z.record(
  text,
  z.strictObject({
    title: text,
    url: z.union([
      z.url({ protocol: /^https?$/ }),
      z.literal("data/bank.json"),
      z.literal(""),
    ]),
  }),
);
export const nodeSchema = z.strictObject({
  id,
  label: text,
  degree,
  group: z.enum(["self", "sister", "lender", "cousin"]),
  native: text.optional(),
  nativeScript: z.enum(["Beng", "Deva", "Orya", "Sylo"]).optional(),
  family: z.enum(families).optional(),
  entries: z.number().int().nonnegative().optional(),
  cluster: z.literal("further-afield").optional(),
  roadCount: z.number().int().positive().optional(),
  via: id.optional(),
  family_name: text.optional(),
  page: text.optional(),
});
export const edgeSchema = z.strictObject({
  source: id,
  target: id,
  kind: z.enum(["borrowing", "contact", "family"]),
  evidence: text,
  sources: refs,
  mutual: z.literal(true).optional(),
});
const point = z.tuple([z.number(), z.number()]);
export const networkSchema = z.object({
  nodes: z.array(nodeSchema).min(1),
  edges: z.array(edgeSchema).min(1),
  layout: z.object({
    canvas: point,
    centre: point,
    rings: z.record(text, z.number()),
    pos: z.record(id, point),
  }),
});
const cell = z
  .strictObject({ text: text.optional(), latin: text.optional() })
  .refine((c) => !!(c.text || c.latin))
  .nullable();
const panelBase = {
  title: text,
  sources: refs,
  note: text.optional(),
  badge: text.optional(),
};
const panel = z.discriminatedUnion("kind", [
  z.strictObject({
    ...panelBase,
    kind: z.literal("facts"),
    rows: z.array(z.strictObject({ label: text, value: text, source: text })),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.literal("rules"),
    rules: z.array(z.strictObject({ rule: text, detail: text })),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.enum(["phrases", "pronouns"]),
    bangla: text.optional(),
    rows: z.array(z.strictObject({ en: text, sister: cell })),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.literal("numbers"),
    rows: z.array(
      z.strictObject({ n: z.number().int().positive(), sister: cell }),
    ),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.enum(["vocab", "table"]),
    rows: z.array(z.strictObject({ en: text, bangla: cell, sister: cell })),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.literal("pattern"),
    words: z.array(z.strictObject({ text, latin: z.string(), gloss: text })),
    equivalent: text,
  }),
  z.strictObject({
    ...panelBase,
    kind: z.literal("examples"),
    rows: z.array(
      z.strictObject({ nagri: text, latin: text, bangla: text, en: text }),
    ),
  }),
  z.strictObject({
    ...panelBase,
    kind: z.literal("compare"),
    rows: z.array(
      z.strictObject({
        en: text,
        bangla: text.nullable(),
        sister: text.nullable(),
      }),
    ),
  }),
]);
const fact = z.tuple([text, text, refs]);
const letters = z.strictObject({
  mode: z.enum(["map", "same", "nagri", "diff"]),
  rule: text,
});
const cheatsheet = z.strictObject({
  panels: z.array(panel),
  gaps: z.array(text),
});
const page = {
  id,
  name: text,
  iso: text,
  standfirst: text,
  sources: refs,
  _status: text,
};
export const sisterSchema = z.strictObject({
  ...page,
  aka: text.optional(),
  native: z.strictObject({
    text,
    script: z.enum(["Beng", "Sylo", "Orya", "Deva"]),
    bn: text.optional(),
    glyph: text.optional(),
    alt: z
      .strictObject({ text, script: z.literal("Tirh"), glyph: text })
      .optional(),
  }),
  ipa: text.nullable(),
  region: text,
  scripts: text,
  closeness: z.union([
    z.strictObject({
      phrase: text,
      levels: z
        .array(z.tuple([z.string(), z.number().min(0).max(5).multipleOf(0.5)]))
        .min(1),
      source: z.literal("brief"),
    }),
    z.strictObject({ phrase: text, source: text.refine((s) => s !== "brief") }),
  ]),
  callout: fact.nullable(),
  mutual: z.array(id),
  alike: z.array(fact),
  different: z.array(fact),
  script: z.strictObject({
    pairs: z.array(z.tuple([text, text, text])).min(1),
    note: text,
    sources: refs,
  }),
  words: z.array(
    z.union([
      z.tuple([text, text, text, text, text, z.string(), refs]),
      z.tuple([text, text, text, text, text, z.string(), refs, text]),
    ]),
  ),
  connections: z.array(id),
  beyond: z.record(id, z.array(id)),
  cheatsheet: cheatsheet.extend({ letters }),
  order: z.number().int().positive(),
  prev: id,
  next: id,
});
export const cousinSchema = z.strictObject({
  ...page,
  name: text.optional(),
  iso: text.optional(),
  family: text,
  native: z
    .strictObject({ text, script: text, latin: text, gloss: text })
    .optional(),
  degree: degree.optional(),
  path: z.array(id).optional(),
  mutual: z.array(id).optional(),
  alsoThrough: z.record(id, z.array(id)).optional(),
  comparison: z
    .strictObject({
      with: id,
      title: text,
      intro: text,
      headings: z.tuple([text, text, text]),
      rows: z.array(z.tuple([text, text, text])).min(1),
      sources: refs,
      notes: z.array(fact).min(1),
    })
    .optional(),
  cheatsheet,
});
const refCell = z.object({ text, latin: text });
export const referenceSchema = z.object({
  source: text,
  phrases: z.record(text, refCell),
  numbers: z.array(refCell.extend({ n: z.number() })),
  pronouns: z.array(refCell.extend({ en: text })),
});
export type FamilyNode = z.infer<typeof nodeSchema>;
export type Edge = z.infer<typeof edgeSchema>;
export type Network = z.infer<typeof networkSchema>;
export type Sister = z.infer<typeof sisterSchema>;
export type Cousin = z.infer<typeof cousinSchema>;
export type Panel = z.infer<typeof panel>;
export type Cell = z.infer<typeof cell>;
