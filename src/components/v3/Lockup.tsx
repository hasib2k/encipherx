"use client";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import MARK from "@/lib/mark-paths.json";
import WORD from "@/lib/wordmark.json";
import { useReduced } from "@/lib/scroll";
import { E } from "./parts";

const [MARK_SHACKLE, MARK_LEG, MARK_BODY] = MARK;
const HIDE = "inset(0% 100% 0% 0%)";
const SHOW = "inset(0% 0% 0% 0%)";

/* Full Encipher lockup (mark + wordmark) as vectors, crisp at any size.
   The wordmark outline is traced from the brand PNG (src/lib/wordmark.json); the mark
   uses the original vector paths, scaled to sit exactly where the PNG has it.
   On first view: the shackle drops shut and the wordmark wipes in, then a slow sheen
   passes over the letters.
   iOS Safari: the in-view check watches the visible wrapper (an element inside <clipPath>
   has no box, so Safari never reports it in view), and the wipe is a CSS clip on an HTML-level
   <svg> rather than an animated SVG <clipPath>, which Safari does not repaint. If either
   fails, the letters stay visible. */
export function EncipherLockup({ className = "" }: { className?: string }) {
  const reduce = useReduced();
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.4 });
  const show = reduce || seen;
  const s = WORD.mark.h / 110;
  const { w: W, h: H } = WORD.box;
  return (
    <div ref={box} role="img" aria-label="Encipher" className={`relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="block h-auto w-full overflow-visible">
        <g transform={`scale(${s})`}>
          <motion.g initial={false} animate={{ y: show ? 0 : -14 }}
            transition={{ type: "spring", stiffness: 240, damping: 13, delay: 0.9 }} fill="var(--accent)">
            <path d={MARK_SHACKLE} />
            <path d={MARK_LEG} />
          </motion.g>
          <path d={MARK_BODY} fill="var(--text)" />
        </g>
      </svg>
      <motion.svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 h-full w-full"
        initial={false} animate={{ clipPath: show ? SHOW : HIDE }} transition={{ duration: 1.3, delay: 0.15, ease: E }}>
        <defs>
          <linearGradient id="lk-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--text)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--text) 62%, var(--accent))" }} />
          </linearGradient>
          <linearGradient id="lk-sheen" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
            <stop offset=".5" style={{ stopColor: "var(--accent)", stopOpacity: 0.9 }} />
            <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
            {!reduce && <animateTransform attributeName="gradientTransform" type="translate" values={`0 0;${W + 260} 0`} dur="7s" begin="1.6s" repeatCount="indefinite" />}
          </linearGradient>
        </defs>
        <path d={WORD.d} fill="var(--text)" />
        <path d={WORD.d} fill="url(#lk-fill)" />
        <path d={WORD.d} fill="url(#lk-sheen)" style={{ mixBlendMode: "screen" }} />
      </motion.svg>
    </div>
  );
}
