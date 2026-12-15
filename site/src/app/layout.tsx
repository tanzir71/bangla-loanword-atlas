import { familyFonts } from "./family-fonts";
import "./globals.css";
import { readFileSync } from "node:fs";
import { base } from "../lib/paths";
import { description, title } from "../lib/metadata";
export const metadata = {
  title,
  description,
  icons: {
    icon: [
      {
        url: base + "/icons/favicon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
      { url: base + "/icons/dhar.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: { url: base + "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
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
      <body className={familyFonts}>{children}</body>
    </html>
  );
}
