import type { Metadata } from "next";
import copy from "@/content/en.json";
import { V3Hero, V3Nav } from "@/components/v3/V3Top";
import { FilmProvider } from "@/components/v3/parts";
import { V3Anchors } from "@/components/v3/V3Anchors";
import {
  V3About, V3Bait, V3Cards, V3Columns, V3Faq, V3Features, V3Footer, V3Inside, V3Marquee1, V3Marquee2, V3Statement, V3Timeline,
} from "@/components/v3/V3Sections";

export const metadata: Metadata = { title: copy.meta.title, description: copy.meta.description };

/* Encipher homepage: stacked panels that slide over each other as you scroll. */
export default function Home() {
  return (
    <div className="v3 relative">
      <a href="#v3-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[var(--v3-brand)] focus:px-4 focus:py-2 focus:text-[var(--v3-brand-on)]">Skip to content</a>
      <V3Anchors />
      <FilmProvider>
        <V3Nav />
        <main id="v3-main">
          <V3Hero />
          <V3Cards />
          <V3Marquee1 />
          <V3About />
          <V3Features />
          <V3Marquee2 />
          <V3Inside />
          <V3Bait />
          <V3Statement />
          <V3Columns />
          <V3Timeline />
          <V3Faq />
        </main>
        <V3Footer />
      </FilmProvider>
    </div>
  );
}
