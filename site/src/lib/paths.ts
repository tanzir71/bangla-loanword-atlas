import type { Script } from "./types";
export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const repo = "https://github.com/tanzir71/bangla-loanword-atlas";
export const origin = "https://tanzir71.github.io";
export const slug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const pathFor = (script: Script, path = "") =>
  base + "/" + script + "/" + path;
