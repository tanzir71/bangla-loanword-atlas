"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  copy,
  family,
  languages,
  otherOrigins,
  roadFor,
} from "../../../lib/bank";
import type { Entry, Story } from "../../../lib/types";
import { ArrivalMap, fill } from "../../ui/ArrivalMap";
import { Inline } from "../../ui/Edition";

export function Road({
  entry,
  story,
  heading,
}: {
  entry: Entry;
  story?: Story;
  heading: ReactNode;
}) {
  const chapters = roadFor(entry, story),
    f = family(entry),
    context = languages[f];
  const [current, setCurrent] = useState(0),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || chapters.length < 2) return;
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items)
          if (item.isIntersecting)
            setCurrent(Number((item.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-30% 0px -30%", threshold: 0.5 },
    );
    for (const el of ref.current.children) observer.observe(el);
    return () => observer.disconnect();
  }, [chapters.length]);
  const mapped = f !== "other" || !!otherOrigins[entry.origin.root];
  const activeLeg = chapters[current].mapLeg;
  const props = { highlight: f, entry, story, activeLeg };
  const indicator = story
    ? "chapter " +
      String(current + 1).padStart(2, "0") +
      " / " +
      String(chapters.length).padStart(2, "0") +
      " · " +
      (activeLeg === "leg2"
        ? copy.stories["w-nilam"].sea
        : chapters[current].step.replace(/^\d+ · /, ""))
    : context.roadLabel;
  return (
    <section className={"section road" + (mapped ? "" : " no-map")}>
      <div className="road-text">
        {heading}
        <div ref={ref}>
          {chapters.map((c, i) => (
            <article
              data-index={i}
              className={current === i ? "chapter active" : "chapter"}
              key={c.step}
              style={
                {
                  "--marker": fill(
                    story?.mapLegs?.[c.mapLeg ?? ""]?.family ?? f,
                  ),
                } as React.CSSProperties
              }
            >
              <p className="meta">{c.step}</p>
              <h3 className="t-en-h3">{c.title}</h3>
              <p>
                <Inline text={c.body} />
              </p>
            </article>
          ))}
        </div>
      </div>
      {mapped && (
        <>
          <div className="desktop road-map">
            <ArrivalMap {...props} variant="desktop" indicator={indicator} />
            {activeLeg === "cousins" && (
              <p className="meta">grey · the same word in other languages</p>
            )}
          </div>
          <div className="mobile mobile-map">
            <ArrivalMap
              {...props}
              variant={context.road === "land" ? "crop-dom" : "mobile"}
              indicator={story?.map?.indicator ?? context.roadLabel}
            />
          </div>
        </>
      )}
    </section>
  );
}
