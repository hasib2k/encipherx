"use client";
import { motion } from "motion/react";
import MARK from "@/lib/mark-paths.json";
import WORD from "@/lib/wordmark.json";
import { useReduced } from "@/lib/scroll";
import { E } from "./parts";

const [MARK_SHACKLE, MARK_LEG, MARK_BODY] = MARK;

/* Full Encipher lockup (mark + wordmark) as vectors, crisp at any size.
   The wordmark outline is traced from the brand PNG (src/lib/wordmark.json); the mark
   uses the original vector paths, scaled to sit exactly where the PNG has it.
   On first view: the shackle drops shut and the wordmark wipes in, then a slow sheen
   passes over the letters. */
export function EncipherLockup({ className = "" }: { className?: string }) {
  const reduce = useReduced();
  const s = WORD.mark.h / 110;
  const { w: W, h: H } = WORD.box;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Encipher">
      <defs>
        <linearGradient id="lk-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--text)" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--text) 62%, var(--accent))" />
        </linearGradient>
        <linearGradient id="lk-sheen" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0" />
          <stop offset=".5" stopColor="var(--accent)" stopOpacity=".9" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          {!reduce && <animateTransform attributeName="gradientTransform" type="translate" values={`0 0;${W + 260} 0`} dur="7s" begin="1.6s" repeatCount="indefinite" />}
        </linearGradient>
        <clipPath id="lk-wipe">
          <motion.rect y="0" height={H} initial={reduce ? false : { width: 0 }} whileInView={{ width: W }} viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.3, delay: 0.15, ease: E }} width={W} />
        </clipPath>
      </defs>
      <g transform={`scale(${s})`}>
        <motion.g initial={reduce ? false : { y: -14 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.4 }}
          transition={{ type: "spring", stiffness: 240, damping: 13, delay: 0.9 }} fill="var(--accent)">
          <path d={MARK_SHACKLE} />
          <path d={MARK_LEG} />
        </motion.g>
        <path d={MARK_BODY} fill="var(--text)" />
      </g>
      <g clipPath="url(#lk-wipe)">
        <path d={WORD.d} fill="url(#lk-fill)" />
        <path d={WORD.d} fill="url(#lk-sheen)" style={{ mixBlendMode: "screen" }} />
      </g>
    </svg>
  );
}

