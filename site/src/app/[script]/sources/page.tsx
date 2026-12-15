import { readFileSync } from "node:fs";
import { Children, type ReactNode } from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { Mixed } from "../../../components/ui/Edition";
import { SourcesPage } from "../../../components/sections/Browse";
import { metadataFor } from "../../../lib/metadata";
export const generateMetadata = metadataFor(
  "sources/",
  "Sources and method - Bangla Loanword Atlas - ধার",
);
const rich = (children: ReactNode) =>
  Children.map(children, (c) =>
    typeof c === "string" ? <Mixed text={c} /> : c,
  );
export default function Page() {
  const md = readFileSync("../SOURCES.md", "utf8").replace(/^# .+\r?\n/, "");
  return (
    <SourcesPage>
      <Markdown
        remarkPlugins={[gfm]}
        components={{
          p: ({ children }) => <p>{rich(children)}</p>,
          li: ({ children }) => <li>{rich(children)}</li>,
          td: ({ children }) => <td>{rich(children)}</td>,
          table: ({ children }) => (
            <div className="table-wrap">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {md}
      </Markdown>
    </SourcesPage>
  );
}
