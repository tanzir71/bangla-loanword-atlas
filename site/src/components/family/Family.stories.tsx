import { useState, type ReactNode } from "react";
import { EditionProvider } from "../ui/Edition";
import { graph, sisters } from "../../lib/family-data";
import {
  DegreeGraph as Graph,
  GraphLabel as Label,
  EgoGraph as Ego,
} from "./Graphs";
import {
  DegreeChip as Degree,
  ClosenessMeter as Meter,
  GapRow as Gaps,
  ScriptText as Text,
} from "./Common";
import {
  ProfilePanel as Profile,
  PathStepper as Steps,
  BottomSheet as Sheet,
  PathChips as Chips,
} from "./Profiles";
import {
  FamilyHub as Hub,
  SisterCard as Sister,
  CousinCard as Cousin,
  Connections as List,
} from "./Hub";
import {
  Cheatsheet as Learn,
  CheatPanel as Panel,
  CheatTable as Table,
  LetterChart as Chart,
  VocabStrip as Vocab,
  AccordionRow as Row,
  rowsFor,
} from "./Cheatsheet";
import { FamilyTeaser as Teaser } from "./Teaser";
import { SisterPage as Compare, CousinPage as Relative } from "./Pages";
const as = sisters[0],
  panels = as.cheatsheet.panels,
  path = graph.shortestPath("shan");
const meta = {
  title: "Family/Network",
  decorators: [
    (
      Story: () => ReactNode,
      { globals }: { globals: { edition?: string } },
    ) => (
      <EditionProvider value={globals.edition === "latin" ? "latin" : "bn"}>
        <Story />
      </EditionProvider>
    ),
  ],
};
export default meta;
function Demo({ initial = "", degree = 0, mobile = false }) {
  const [selected, onSelect] = useState(initial);
  return (
    <div style={{ maxWidth: mobile ? 358 : 900 }}>
      <Graph
        selectedId={selected}
        onSelect={onSelect}
        filter={{ degree, query: "" }}
        compact={mobile}
      />
    </div>
  );
}
export const DegreeGraph = () => <Demo />;
export const FilteredSecond = () => <Demo degree={2} />;
export const SelectedShan = () => <Demo initial="shan" />;
export const SelectedSylheti = () => <Demo initial="sylheti" />;
export const MobileScale = () => <Demo mobile />;
export const GraphLabel = () => (
  <svg width="370" height="60">
    <Label
      node={graph.node("assamese")}
      x={20}
      y={30}
      anchor="start"
      ring={1}
    />
  </svg>
);
export const DegreeChip = () => <Degree degree={3} />;
export const ProfilePanel = () => (
  <div style={{ maxWidth: 380 }}>
    <Profile nodeId="shan" close={() => {}} />
  </div>
);
export const PathStepper = () => <Steps path={path} />;
export const PathChips = () => <Chips path={path} />;
export const BottomSheet = () => <Sheet nodeId="shan" close={() => {}} />;
export const ClosenessMeter = () => (
  <Meter level={3.5} label="Moderate to high · editorial" />
);
export const SisterCard = () => (
  <div style={{ width: 248 }}>
    <Sister sister={as} />
  </div>
);
export const CousinCard = () => (
  <div style={{ width: 248 }}>
    <Cousin cousin={graph.node("shan")} />
  </div>
);
export const EgoGraph = () => <Ego sisterId={as.id} />;
export const Cheatsheet = () => <Learn sister={as} />;
export const CheatPanel = () => <Panel panel={panels[0]} name={as.name} />;
export const CheatTable = () => (
  <div style={{ maxWidth: 382 }}>
    <Table rows={rowsFor(panels[2])} name={as.name} />
  </div>
);
export const LetterChart = () => <Chart sister={sisters[4]} />;
export const VocabStrip = () => (
  <Vocab panel={panels.find((p) => p.kind === "vocab")!} name={as.name} />
);
export const GapRow = () => <Gaps gaps={["numbers", "survival phrases"]} />;
export const AccordionRow = () => (
  <Row title="Letters" group="Read">
    <Chart sister={as} />
  </Row>
);
export const ScriptText = () => (
  <Text text="অসমীয়া · ꠍꠤꠟꠐꠤ · मैथिली · 𑒧𑒻𑒟𑒱𑒪𑒲 · ଓଡ଼ିଆ · ၵႂၢမ်းတႆး" />
);
export const Connections = () => <List select={() => {}} />;
export const FamilyTeaser = () => <Teaser />;
export const NetworkHub = () => <Hub />;
export const SisterPage = () => <Compare sister={as} />;
export const Chatgaiya = () => (
  <Compare sister={sisters.find((s) => s.id === "chatgaiya")!} />
);
export const Rohingya = () => <Relative id="rohingya" />;
export const CousinPage = () => <Relative id="shan" />;
