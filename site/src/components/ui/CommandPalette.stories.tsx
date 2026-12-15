import { SearchPill } from "./Library";
import { CommandPalette } from "./CommandPalette";
const meta = { title: "UI/Search" };
export default meta;
export const Desktop = () => (
  <>
    <SearchPill />
    <CommandPalette />
  </>
);
export const Mobile = () => (
  <>
    <SearchPill shortcut={false} />
    <CommandPalette />
  </>
);
