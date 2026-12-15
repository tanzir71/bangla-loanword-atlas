import { ScriptSwitch } from "./Nav";
import { EditionProvider } from "./Edition";
const meta = { title: "UI/Script switch" };
export default meta;
export const Bangla = () => <ScriptSwitch />;
export const Phonetic = () => (
  <EditionProvider value="latin">
    <ScriptSwitch />
  </EditionProvider>
);
export const BanglaMobile = () => <ScriptSwitch compact />;
export const PhoneticMobile = () => (
  <EditionProvider value="latin">
    <ScriptSwitch compact />
  </EditionProvider>
);

BanglaMobile.parameters = { viewport: { defaultViewport: "mobile2" } };
PhoneticMobile.parameters = BanglaMobile.parameters;
