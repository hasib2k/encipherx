"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import copy from "@/content/en.json";
import { useTheme } from "./Providers";

const GLYPHS = "0123456789abcdef";
const L = copy.loader;

/* The app's boot screen (from the prototype), played once per browser session.
   It's in the server HTML so it covers the page from the first paint; the head
   script marks the page as already booted on later loads, and CSS hides it. */
export function Loader() {
  const { booted, setBooted } = useTheme();
  const [step, setStep] = useState(0);
  const [word, setWord] = useState(() => L.wordmark.replace(/[^ ]/g, "0"));
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (booted) { setShow(false); return; }
    const t: ReturnType<typeof setTimeout>[] = [];
    // decode the wordmark between 0.9s and 1.8s
    const start = performance.now() + 900;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start) / 900));
      const n = Math.floor(k * L.wordmark.length);
      setWord(Array.from(L.wordmark).map((c, i) => (c === " " || i < n ? c : GLYPHS[(Math.random() * 16) | 0])).join(""));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    t.push(setTimeout(() => setStep(1), 900), setTimeout(() => setStep(2), 1800));
    t.push(setTimeout(() => {
      setShow(false);
      try { sessionStorage.setItem("enc-booted", "1"); } catch {}
    }, 2500));
    return () => { t.forEach(clearTimeout); cancelAnimationFrame(raf); };
  }, [booted]);

  return (
    <AnimatePresence onExitComplete={() => { document.documentElement.dataset.booted = "1"; setBooted(true); }}>
      {show && (
        <motion.div key="boot" role="status" aria-label={L.label}
          exit={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="boot fixed inset-0 z-[100] flex-col items-center justify-center gap-5 bg-bg text-text">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[45vh]" style={{ background: "var(--wash)" }} />
          <svg width="120" height="132" viewBox="0 0 120 132" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="relative text-accent" aria-hidden="true">
            <path className="sh" pathLength={1} d="M60 6l46 17v36c0 33-20 55-46 67C34 114 14 92 14 59V23z" />
            <path className="xa" pathLength={1} d="M42 46l36 40" />
            <path className="xb" pathLength={1} d="M78 46L42 86" />
          </svg>
          <span className="relative font-mono text-[34px] font-bold tracking-[0.02em]" suppressHydrationWarning>{word}</span>
          <span className="bar relative block h-[3px] w-40 overflow-hidden rounded-full bg-line-strong"><i className="block h-full bg-accent" /></span>
          <span className="relative min-h-5 text-[14px] text-muted">
            <AnimatePresence mode="wait">
              <motion.span key={step} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="inline-block">
                {L.steps[step]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
