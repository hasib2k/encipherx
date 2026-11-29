"use client";
import { useEffect } from "react";

/* ---------------------------------------------------------------
   In-page links (#about, #features, ...) that land on the right
   section. v3's panels are position: sticky, so while one is stuck its
   on-screen position (what the browser and Lenis use for anchors) is
   wrong, and links to sections above you landed far off. Here we add up
   the real heights and margins of the blocks before the target instead,
   and land with its content just below the floating nav.
   (Ported from the MaxFit Gym project, which grew out of this layout.)
---------------------------------------------------------------- */
type LenisLike = { scrollTo: (y: number, o?: { duration?: number; force?: boolean }) => void };

function naturalTop(el: HTMLElement): number {
  const main = document.querySelector("main");
  const docTop = (n: Element) => n.getBoundingClientRect().top + window.scrollY;
  if (!main) return docTop(el);
  if (el === main) return docTop(main);
  // the direct child of <main> that holds el, if any
  let block: HTMLElement = el;
  while (block.parentElement && block.parentElement !== main && block !== document.body) block = block.parentElement;
  if (block.parentElement === main) {
    const inner = el === block ? 0 : el.getBoundingClientRect().top - block.getBoundingClientRect().top;
    let y = docTop(main);
    for (const c of Array.from(main.children) as HTMLElement[]) {
      const mt = parseFloat(getComputedStyle(c).marginTop) || 0;
      if (c === block) return y + mt + inner;
      y += mt + c.offsetHeight;
    }
  }
  // outside <main> (the footer): it starts where main ends
  const foot = el.closest("footer") as HTMLElement | null;
  if (foot) {
    const mt = parseFloat(getComputedStyle(foot).marginTop) || 0;
    return docTop(main) + main.offsetHeight + mt + (el === foot ? 0 : el.getBoundingClientRect().top - foot.getBoundingClientRect().top);
  }
  return docTop(el);
}

function scrollToY(y: number) {
  const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
  if (lenis) lenis.scrollTo(y, { duration: 1.4, force: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function V3Anchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a[href^='#']") as HTMLAnchorElement | null;
      const id = a?.getAttribute("href")?.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el || !id) return;
      e.preventDefault();
      let y = 0;
      if (id !== "top") {
        const nav = document.querySelector("header")?.firstElementChild?.getBoundingClientRect().bottom ?? 0;
        const pad = parseFloat(getComputedStyle(el).paddingTop) || 0;
        y = Math.max(0, naturalTop(el) + pad - nav - 16);
        // a column inside the pinned sideways section: that section knows where the column comes to rest
        const host = el.parentElement?.closest("section") as (HTMLElement & { anchorY?: (el: HTMLElement, top: number) => number | null }) | null;
        const hy = host?.anchorY?.(el, naturalTop(host));
        if (hy != null) y = Math.max(0, hy);
      }
      // run after any other anchor handler (Lenis's own uses the wrong, stuck position)
      setTimeout(() => scrollToY(y), 0);
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
