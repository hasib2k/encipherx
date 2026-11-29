import type { ReactNode } from "react";
import { V3Nav } from "@/components/v3/V3Top";
import { V3Footer } from "@/components/v3/V3Sections";

/* Plain text pages (privacy, security, legal, 404) in the site's own frame. */
export function SimplePage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="v3 relative">
      <V3Nav base="/" />
      <main id="v3-main" className="relative z-10 mx-auto min-h-[70svh] max-w-[980px] px-5 pt-40 pb-32 md:px-10">
        <h1 className="v3-display text-[clamp(44px,7vw,88px)]">{title}</h1>
        <div className="mt-10 flex max-w-[40em] flex-col gap-4 text-[17px] leading-relaxed text-[var(--muted)]">{children}</div>
      </main>
      <V3Footer base="/" />
    </div>
  );
}
