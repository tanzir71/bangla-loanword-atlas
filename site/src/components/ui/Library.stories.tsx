import * as UI from "./Library";
import { NavDesktop, NavMobile, StickyBar } from "./Nav";
import { themes, index, journeyFor, themeMix } from "../../lib/bank";
const meta = { title: "UI/Library" };
export default meta;
const e = index.get("w-nilam")!;
export const Chip = () => (
  <div className="flex gap-2">
    <UI.Chip dot="persian" label="Persian" href="#" />
    <UI.Chip tone="surface" dot="arabic" label="Arabic" href="#" />
    <UI.Chip tone="ink" label="Song pick" href="#" />
  </div>
);
export const Button = () => <UI.Button href="#entry" label="Open entry" />;
export const Stat = () => <UI.Stat value={themes.length} label="themes" />;
export const SectionHead = () => (
  <>
    <UI.SectionHead
      eyebrow="01 · at a glance"
      title="Origins"
      aside="Where the words came from"
    />
    <UI.SectionHead
      eyebrow="02 · three ways in"
      title="Court, port and empire"
    />
  </>
);
export const SearchPill = () => (
  <>
    <UI.SearchPill />
    <UI.SearchPill shortcut={false} />
  </>
);
export const WordCard = () => (
  <div style={{ width: 205 }}>
    <UI.WordCard entry={e} />
  </div>
);
export const MixBar = () => <UI.MixBar mix={themeMix(themes[0].items)} />;
export const ThemeTile = () => (
  <div style={{ width: 205 }}>
    <UI.ThemeTile {...themes[0]} />
  </div>
);
export const JourneyStop = () => (
  <ol>
    {journeyFor(e).map((stop, i, list) => (
      <UI.JourneyStop
        stop={stop}
        key={i}
        entry={e}
        step={i + 1}
        last={i === list.length - 1}
      />
    ))}
  </ol>
);
export const PhraseRow = () => (
  <>
    <UI.PhraseRow entry={index.get("p-ek-dome")!} />
    <UI.PhraseRow entry={index.get("p-dom-achhe")!} />
  </>
);
export const SourceRow = () => (
  <UI.SourceRow
    n={1}
    title="Wiktionary"
    url={e.source.url!}
    detail={e.origin.form}
    usedFor="origin"
  />
);
export const WordPopover = () => <UI.WordPopover entry={e} />;
export const DesktopNavigation = () => <NavDesktop />;
export const MobileNavigation = () => <NavMobile />;
export const BottomBar = () => <StickyBar entry={e} />;
export const Icons = () => (
  <div className="flex gap-4">
    {(
      [
        "search",
        "menu",
        "arrow-right",
        "chevron-left",
        "external",
        "filter",
        "share",
        "play",
      ] as const
    ).map((name) => (
      <UI.Icon name={name} key={name} size={24} />
    ))}
  </div>
);
export const InteractiveStates = () => (
  <div className="grid gap-6">
    {[Chip, Button, WordCard, ThemeTile, PhraseRow, SourceRow, SearchPill].map(
      (Component, i) => (
        <div key={i}>
          <Component />
        </div>
      ),
    )}
  </div>
);
InteractiveStates.play = async ({
  canvasElement,
}: {
  canvasElement: HTMLElement;
}) => canvasElement.querySelector("a")?.focus();

MobileNavigation.parameters = { viewport: { defaultViewport: "mobile2" } };
BottomBar.parameters = MobileNavigation.parameters;
