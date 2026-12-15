import type { z } from "zod";
import type { languageSchema, eraSchema, storySchema } from "./schema";

export const families = [
  "persian",
  "arabic",
  "portuguese",
  "english",
  "turkic",
  "dutch",
  "other",
] as const;
export const tiers = ["pick", "hook", "line", "spent", "avoid"] as const;
export type Family = (typeof families)[number];
export type Tier = (typeof tiers)[number];
export type Script = "bn" | "latin";
export type Story = z.infer<typeof storySchema>;
export type LanguageInfo = z.infer<typeof languageSchema>;
export type Era = z.infer<typeof eraSchema>;
export type Stop = Omit<Story["journey"][number], "source">;
export interface Entry {
  id: string;
  kind: "word" | "phrase";
  bn: string;
  latin: string;
  sing?: string;
  syllables?: number;
  meaning: string;
  literal?: string;
  theme: string;
  tier: Tier;
  status: string;
  title?: string;
  line?: string;
  note?: string;
  caution?: string;
  pos?: string;
  register: string;
  type?: string;
  tone?: string;
  loanword?: string[];
  twin?: string;
  near_spent?: string;
  origin: { root: string; form?: string; route: string; languages: string[] };
  source: {
    type:
      | "wiktionary"
      | "wiktionary-descendants"
      | "wikipedia"
      | "parts"
      | "partial"
      | "unverified";
    url?: string;
    missing?: string[];
  };
  usage_source?: string;
}
