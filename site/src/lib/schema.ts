import { z } from "zod";
import { families } from "./types";

const string = z.string().min(1);
const family = z.enum(families);
const dir = z.enum(["ltr", "rtl"]);
const source = z.object({
  title: string,
  usedFor: string,
  url: z.union([
    z.url({ protocol: /^https?$/ }),
    z.literal("../data/bank.json"),
  ]),
});
export const eraSchema = z.object({
  from: z.number(),
  to: z.number(),
  label: string,
});
export const languageSchema = z.object({
  label: string,
  native: string,
  nativeLang: string,
  dir,
  road: z.enum(["land", "sea", "other"]),
  roadLabel: string,
  era: eraSchema.nullable(),
  summary: string,
  wallNote: string,
  status: z.enum(["draft", "reviewed"]),
  sources: z.array(source),
  map: z.object({
    origin: string.nullable(),
    originLabel: string.optional(),
    terminus: string,
    route: string.nullable(),
  }),
});
export const languagesSchema = z.object({
  order: z.array(family),
  stripOrder: z.array(family),
  families: z.record(family, languageSchema),
  otherOrigins: z.record(string, string.nullable()),
});
export const erasSchema = z.object({
  axis: z.object({
    from: z.number(),
    to: z.number(),
    ticksEvery: z.number().positive(),
  }),
  bars: z.array(eraSchema.extend({ family })),
  waysIn: z.array(
    z.object({
      id: string,
      title: string,
      years: string,
      families: z.array(family),
      hero: string,
      also: z.array(string),
      body: string,
    }),
  ),
});
const pin = z.object({
  place: string,
  label: string.optional(),
  form: string.optional(),
  script: string.optional(),
  note: string.optional(),
});
const form = z.object({
  lang: string,
  form: string,
  translit: string.nullable(),
  script: string,
  dir: dir.optional(),
});
export const storySchema = z.object({
  id: string,
  status: z.enum(["draft", "reviewed"]),
  checked: z.iso.date(),
  summary: string.optional(),
  glossHeadline: string.optional(),
  glossRest: string.optional(),
  journey: z
    .array(
      form.extend({
        family: family.nullable(),
        gloss: string,
        source: z.number(),
      }),
    )
    .nonempty(),
  chapters: z
    .array(
      z.object({
        step: string,
        title: string,
        body: string,
        mapLeg: string.nullable(),
        sources: z.array(z.number()),
      }),
    )
    .nonempty(),
  mapLegs: z
    .record(
      string,
      z.object({
        family,
        waypoints: z.union([
          z.array(z.tuple([z.number(), z.number()])),
          string,
        ]),
        precomputed: string.optional(),
      }),
    )
    .optional(),
  mapPins: z.array(pin).optional(),
  map: z
    .object({
      variant: z.enum(["crop-dom", "desktop", "mobile"]),
      route: string,
      pins: z.array(pin),
      indicator: string,
    })
    .optional(),
  soundAlignment: z
    .object({
      from: string,
      to: string,
      pairs: z.array(
        z.object({ a: string, b: string, changed: z.boolean(), note: string }),
      ),
      disclaimer: string,
    })
    .optional(),
  cousins: z.array(form.extend({ place: string.nullable() })).optional(),
  cousinsNote: string.optional(),
  usage: z
    .object({
      meaningLong: string.optional(),
      phrase: z
        .object({ bn: string, translit: string, gloss: string })
        .optional(),
    })
    .optional(),
  related: z
    .object({
      sameRoad: z.array(string),
      sameRoute: z.array(string),
      sameTheme: z.array(string),
      nearby: z.array(string),
    })
    .partial()
    .optional(),
  sources: z.array(source.extend({ n: z.number(), detail: string })).nonempty(),
});
