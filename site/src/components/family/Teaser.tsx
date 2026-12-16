"use client";
import { graph, sisters, sisterCaption } from "../../lib/family-data";
import { useEdition, useLink } from "../ui/Edition";
import { Button, Icon, SectionHead } from "../ui/Library";
import { Native } from "./Common";
import { DegreeGraph } from "./Graphs";
export function FamilyTeaser() {
  const link = useLink(),
    ph = useEdition() === "latin",
    [one, two, three] = graph.counts;
  return (
    <section id="family" className="family-teaser family-section">
      <div className="family-flow">
        <SectionHead
          eyebrow="05 · beyond the loans"
          title="The lenders are only half the family"
        />
        <p className="t-en-lead text-ink-2">
          The map above shows where borrowed words came from. Explore Bangla’s
          sister languages below, or compare{" "}
          <a
            className="underline"
            href={link("family/cousins/rohingya/#comparison")}
          >
            Chatgaiya and Rohingya
          </a>{" "}
          across the Naf River.
        </p>
        <div className="teaser-names">
          {sisters.map((s) => (
            <a key={s.id} href={link("family/" + s.id + "/")}>
              <span className="t-bn-title">
                <Native id={s.id} paired={false} />
              </span>
              <span className="meta">{sisterCaption(s, ph).toLowerCase()}</span>
            </a>
          ))}
        </div>
        <p className="meta">
          {one} first-degree　·　{two} second　·　{three} third
        </p>
        <div className="family-actions">
          <Button href={link("family/")} label="Explore the family network" />
          <a className="t-en-label" href={link("family/?select=shan")}>
            How is Bangla related to Shan? <Icon name="arrow-right" size={16} />
          </a>
        </div>
      </div>
      <figure>
        <DegreeGraph preview />
        <figcaption className="meta text-center">
          colour: the six lenders on the map · black: sisters · grey: cousins
        </figcaption>
      </figure>
    </section>
  );
}
