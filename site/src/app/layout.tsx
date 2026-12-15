import "./globals.css";
import { readFileSync } from "node:fs";
import { base } from "../lib/paths";
import { description, title } from "../lib/metadata";
export const metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Bangla Loanword Atlas",
  },
};
const edition = readFileSync("scripts/edition.js", "utf8");

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          data-base={base}
          dangerouslySetInnerHTML={{ __html: edition }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
