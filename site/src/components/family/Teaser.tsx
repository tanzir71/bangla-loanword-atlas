"use client";
import { graph, sisters } from "../../lib/family-data";
import { useLink } from "../ui/Edition";
import { Button, Icon, SectionHead } from "../ui/Library";
import { Native } from "./Common";
import { DegreeGraph } from "./Graphs";
export function FamilyTeaser() {
  const link = useLink(),
    [one, two, three] = graph.counts;
  return (
    <section id="family" className="family-teaser family-section">
      <div className="family-flow">
        <SectionHead
          eyebrow="05 · beyond the loans"
          title="The lenders are only half the family"
        />
        <p className="t-en-lead text-ink-2">
          The six colours on the map are Bangla’s first-degree connections:
          languages that lent it words. Bangla also has five sisters from the
          same Magadhan root, and through them it is related to languages it
          never borrowed from.
        </p>
        <div className="teaser-names">
          {sisters.map((s) => (
            <a key={s.id} href={link("family/" + s.id + "/")}>
              <span className="t-bn-title">
                <Native id={s.id} paired={false} />
              </span>
              <span className="meta">{s.name.toLowerCase()}</span>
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
