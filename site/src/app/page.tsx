import { Nav } from "../components/ui/Nav";
import {
  Hero,
  LanguageStrip,
  WaysIn,
} from "../components/sections/atlas/Overview";
export default function Atlas() {
  return (
    <div className="wrap">
      <Nav />
      <main id="main">
        <Hero />
        <LanguageStrip />
        <WaysIn />
      </main>
    </div>
  );
}
