import { FamilyTeaser } from "../components/family/Teaser";
import { WordWall } from "../components/sections/atlas/WordWall";
import { ThemesGrid, Footer } from "../components/sections/atlas/End";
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
        <WordWall />
        <ThemesGrid />
        <FamilyTeaser />
      </main>
      <Footer />
    </div>
  );
}
