"use client";
import { BuilderCredit } from "../../ui/BuilderCredit";
import { useState } from "react";
import { coverage, themes, total, updated } from "../../../lib/bank";
import { repo } from "../../../lib/paths";
import { useEdition, useLink } from "../../ui/Edition";
import { Chip, Icon, SectionHead, ThemeTile } from "../../ui/Library";

export function ThemesGrid() {
  const [all, set] = useState(false),
    link = useLink();
  return (
    <section id="themes" className="section">
      <SectionHead
        eyebrow="04 · by theme"
        title="Seventeen corners of everyday life"
      />
      <div className={"theme-grid" + (all ? " expanded" : "")}>
        {themes.map((theme) => (
          <ThemeTile key={theme.name} {...theme} />
        ))}
        <a className="tile all-themes" href={link("?lens=theme#words")}>
          <span className="t-en-h3">All {themes.length} themes</span>
          <Icon name="arrow-right1" size={22} />
        </a>
      </div>
      {!all && (
        <button
          className="mobile chip ink all-mobile"
          onClick={() => set(true)}
        >
          All {themes.length} themes <Icon name="arrow-right" />
        </button>
      )}
    </section>
  );
}
export function Meter() {
  return (
    <div className="meter">
      <p className="meta">how sure are we about the origins</p>
      <div className="coverage" role="img" aria-label={total + " entries"}>
        {coverage.map(({ status, count }) => (
          <i key={status} style={{ flex: count }} />
        ))}
      </div>
      <div className="meta">
        {coverage.map(({ status, count }) => (
          <span key={status}>
            {count} {status === "sourced" ? "linked to a source" : status}
          </span>
        ))}
      </div>
    </div>
  );
}
export function Footer() {
  const link = useLink(),
    script = useEdition();
  return (
    <footer>
      <div className="foot-top">
        <div>
          <a href={link()}>
            {script === "bn" ? (
              <span className="t-bn-display" lang="bn">
                ধার
              </span>
            ) : (
              <span className="t-ph-display">dhar</span>
            )}
          </a>
          <p className="t-en-small">
            A field guide to the words Bangla borrowed. Built from the loanword
            bank data, updated{" "}
            {new Date(updated).toLocaleDateString("en-GB", {
              timeZone: "UTC",
              dateStyle: "medium",
            })}
            .
          </p>
        </div>
        <div>
          <Meter />
          <div className="foot-links">
            <Chip label="Sources and method" href={link("sources/")} />
            <Chip
              label="Data on GitHub"
              href={repo + "/blob/main/data/bank.json"}
            />
            <Chip label="Suggest a correction" href={repo + "/issues/new"} />
          </div>
        </div>
      </div>
      <div className="foot-bottom">
        <p className="meta">
          Origins come from English Wiktionary and Wikipedia (CC BY-SA),
          restated in new words. Meanings, cautions and singing notes were
          written for the bank, not taken from a dictionary.
        </p>
        <BuilderCredit />
      </div>
    </footer>
  );
}
