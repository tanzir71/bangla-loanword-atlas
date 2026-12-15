import { ArrivalMap } from "./ArrivalMap";
import { index } from "../../lib/bank";
import nilam from "../../../../content/stories/w-nilam.json";
import dom from "../../../../content/stories/w-dom.json";
import { storySchema } from "../../lib/schema";
const meta = { title: "UI/ArrivalMap", component: ArrivalMap };
export default meta;
export const Atlas = () => (
  <div style={{ maxWidth: 848 }}>
    <ArrivalMap variant="desktop" />
  </div>
);
export const Mobile = () => (
  <div style={{ width: 358 }}>
    <ArrivalMap variant="mobile" />
  </div>
);
const nilamProps = {
  entry: index.get(nilam.id),
  story: storySchema.parse(nilam),
  highlight: "portuguese" as const,
};
export const Sea = () => (
  <ArrivalMap variant="desktop" {...nilamProps} activeLeg="leg2" />
);
export const Cousins = () => (
  <ArrivalMap variant="desktop" {...nilamProps} activeLeg="cousins" />
);
export const Land = () => (
  <div style={{ width: 358 }}>
    <ArrivalMap
      variant="crop-dom"
      entry={index.get(dom.id)}
      story={storySchema.parse(dom)}
      highlight="persian"
      indicator={dom.map.indicator}
    />
  </div>
);
