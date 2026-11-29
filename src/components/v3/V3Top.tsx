"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import copy from "@/content/en.json";
import MARK from "@/lib/mark-paths.json";
import { useReduced } from "@/lib/scroll";
import { CipherField } from "../effects";
import { LivePhone, type LivePhoneHandle, type PhoneFlow, type PhoneScreen } from "../LivePhone";
import { Icon, Logo, type IconName } from "../ui";
import { E } from "./parts";

const v = copy.v3;
const CH = copy.app.chapters.filter((c) => c.id !== "theme");

/* Floating pill navigation. */
export function V3Nav({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <div className="mx-auto flex h-16 max-w-[980px] items-center gap-4 rounded-full border border-white/10 bg-[var(--v3-dark)]/85 pr-2 pl-6 backdrop-blur-md">
        <a href={base ? "/" : "#top"} aria-label="Encipher, back to top" className="flex shrink-0 items-center"><Logo className="h-6" /></a>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-5 md:flex lg:gap-7">
          {v.nav.map((l) => <a key={l.href} href={base + l.href} className="text-[14px] text-[var(--muted)] transition-colors hover:text-[var(--text)]">{l.label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a href={base + "#demo"} className="v3-pill v3-pill-brand !min-h-12 max-sm:hidden">{copy.nav.cta}</a>
          <button type="button" aria-expanded={open} aria-controls="v3-menu" aria-label={open ? copy.nav.close : copy.nav.menu} onClick={() => setOpen((o) => !o)}
            className="grid size-12 place-items-center rounded-full bg-[var(--v3-card)] md:hidden"><Icon name={open ? "close" : "menu"} size={20} /></button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="v3-menu" aria-label="Mobile" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: E }}
            className="mx-auto mt-2 flex max-w-[980px] flex-col rounded-[28px] border border-white/10 bg-[var(--v3-dark)]/95 p-3 backdrop-blur-md md:hidden">
            {v.nav.map((l) => <a key={l.href} href={base + l.href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 text-[18px] font-semibold hover:bg-[var(--v3-card)]">{l.label}</a>)}
            <a href={base + "#demo"} onClick={() => setOpen(false)} className="v3-pill v3-pill-brand mt-2">{copy.nav.cta}</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------------------------------------------------------------
   Headline pieces
---------------------------------------------------------------- */
/* Mark tile whose shackle clicks shut every few seconds. */
function MarkTile({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center rounded-[24%] bg-[var(--v3-card)] text-[var(--v3-brand)] shadow-[0_0_40px_color-mix(in_oklab,var(--v3-brand)_25%,transparent)] ${className}`}>
      <svg viewBox="-2 -14 64 126" className="h-[60%] w-auto" fill="currentColor" aria-hidden="true">
        <g className="v3-shackle"><path d={MARK[0]} /><path d={MARK[1]} /></g>
        <path d={MARK[2]} />
      </svg>
    </span>
  );
}

function HexTile({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-grid place-items-center bg-[var(--v3-card)] text-[var(--v3-brand)] [clip-path:polygon(25%_4%,75%_4%,100%_50%,75%_96%,25%_96%,0_50%)] ${className}`}>
      <Icon name="lock" size={40} className="h-[45%] w-auto" />
    </span>
  );
}

/* A word that rises out of its own mask. */
function Word({ children, delay }: { children: string; delay: number }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
      <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 0.9, delay, ease: E }}>{children}</motion.span>
    </span>
  );
}

/* A tile that pops in with a spring, then keeps bobbing. */
function Pop({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <motion.span className="inline-flex" initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay }}>
      <span className="v3-bob inline-flex" style={{ animationDelay: `${delay}s` }}>{children}</span>
    </motion.span>
  );
}

/* One headline line that lifts and fades with the (smoothed) scroll. Motion values, no blur:
   moves on the GPU without re-rendering React on every scroll step. */
function LiftLine({ lift, i, className, children }: { lift?: MotionValue<number>; i: number; className: string; children: React.ReactNode }) {
  const still = useMotionValue(0);
  const l = lift ?? still;
  const y = useTransform(l, (x) => `${-x * (16 + i * 8)}vh`);
  const opacity = useTransform(l, (x) => Math.max(0, 1 - x * (1 + i * 0.12)));
  return <motion.span aria-hidden="true" style={{ y, opacity }} className={className}>{children}</motion.span>;
}

function Headline({ className = "", lift }: { className?: string; lift?: MotionValue<number>; animated?: boolean }) {
  const h = v.hero;
  return (
    <h1 aria-label={copy.hero.lines.join(" ")} className={`v3-display text-center text-[var(--v3-brand)] ${className}`}>
      <LiftLine lift={lift} i={0} className="flex flex-wrap items-center justify-center gap-x-[0.28em]">
        <Word delay={0.1}>{h.lineA}</Word><Pop delay={0.55}><MarkTile className="size-[0.86em]" /></Pop><Word delay={0.2}>{h.lineA2}</Word>
      </LiftLine>
      <LiftLine lift={lift} i={1} className="block"><Word delay={0.3}>{h.lineB}</Word></LiftLine>
      <LiftLine lift={lift} i={2} className="flex flex-wrap items-center justify-center gap-x-[0.28em]">
        <Word delay={0.4}>{h.lineC}</Word><Pop delay={0.75}><HexTile className="size-[0.8em]" /></Pop>
      </LiftLine>
    </h1>
  );
}

/* Giant chapter word: letters rise softly into place, one after another; the old word fades up and out.
   Opacity and position only (no blur or 3D flip), so it stays smooth on any machine. */
/* ref is passed on to the root so AnimatePresence mode="popLayout" can measure the leaving word (React 19: ref is a prop) */
/* From md up the word is split in two halves that sit either side of the phone (SECU | RITY), so no
   letter hides behind it: at a space when there is one, otherwise in the middle. --gap is the phone's
   width (its height × 414/868) plus breathing room; the type shrinks so the longer half always fits. */
const WORD_GAP = "calc(min(68svh,620px) * 0.477 + 64px)";
/* small screens: the phone sits just above the pill bar + skip button (152px from the bottom), and the
   chapter word gets a band under the nav (~80px) sized to the word: its line height for the longest word
   at this screen width plus ~12px each side. The phone takes all the height that is left (max 600px).
   --mband and --mph are set on the hero's sticky frame. */
const M_VARS = {
  ["--mband" as string]: "min(calc((100vw - 40px) / 5.92 * 0.92 + 24px), 84px)",
  ["--mph" as string]: "min(calc(100svh - 232px - var(--mband)), 600px)",
} as React.CSSProperties;
const M_BAND = "(100svh - 232px - var(--mph))";

/* hero autoplay timing (ms): idle time before the countdown starts, how long each chapter's flow in the
   phone runs from the moment the chapter opens, and extra time to read the result */
const AUTO_IDLE = 1200;
const AUTO_DWELL: Record<string, number> = { signin: 6500, chats: 5000, calls: 3500, device: 4500 };
const AUTO_READ = 2200;
function splitWord(text: string): [string, string] {
  const sp = text.indexOf(" ");
  if (sp > 0) return [text.slice(0, sp), text.slice(sp + 1)];
  const cut = Math.ceil(text.length / 2);
  return [text.slice(0, cut), text.slice(cut)];
}
const letterV = {
  in: { opacity: 0, y: "0.32em" },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: E } },
  out: { opacity: 0, y: "-0.18em", transition: { duration: 0.28, ease: "easeIn" } },
} as const;
function Letters({ text, from = 0 }: { text: string; from?: number }) {
  return <>{Array.from(text).map((l, i) => <motion.span key={from + i} className="inline-block whitespace-pre" variants={letterV}>{l}</motion.span>)}</>;
}
function ChapterWord({ text, ref }: { text: string; ref?: React.Ref<HTMLDivElement> }) {
  const [a, b] = splitWord(text);
  const longest = Math.max(a.length, b.length);
  return (
    <motion.div ref={ref} key={text} className="relative"
      initial="in" animate="show" exit="out" variants={{ in: {}, show: { transition: { staggerChildren: 0.03 } }, out: {} }}>
      {/* small screens: the whole word on one line in the band above the phone, as large as the
          screen width and the band's height allow */}
      <p className="v3-display relative whitespace-nowrap px-5 text-[var(--v3-brand)] md:hidden"
        style={{ fontSize: `clamp(26px, min(calc((100vw - 40px) / ${(text.length * 0.74).toFixed(2)}), calc((${M_BAND} - 24px) / 0.92)), 68px)` }}>
        <Letters text={text} />
      </p>
      {/* md and up: two halves either side of the phone */}
      <p className="v3-display relative hidden items-center text-[var(--v3-brand)] md:grid"
        style={{
          gridTemplateColumns: `1fr ${WORD_GAP} 1fr`,
          fontSize: `clamp(48px, min(15vw, calc((50vw - ${WORD_GAP} / 2 - 28px) / ${(longest * 0.74).toFixed(2)})), 220px)`,
        }}>
        <span className="col-start-1 text-right"><Letters text={a} /></span>
        <span className="col-start-3 text-left"><Letters text={b} from={a.length} /></span>
      </p>
    </motion.div>
  );
}

/* Glass notification card that pops in beside the phone. */
function Note({ n, side, i }: { n: { icon: string; t: string; s: string }; side: "l" | "r"; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.8, y: 24, x: side === "l" ? 30 : -30 }} animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }} transition={{ type: "spring", stiffness: 170, damping: 24, delay: 0.2 + i * 0.1 }}
      className="w-[260px]">
      <div className="v3-bob flex items-center gap-3 rounded-[20px] border border-white/10 bg-[var(--v3-dark)]/70 p-3.5 shadow-[0_20px_50px_rgba(0,0,0,.45)] backdrop-blur-md" style={{ animationDelay: `${i * 0.9}s` }}>
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border border-white/12 bg-white/[0.04] text-[var(--v3-brand-hi)]"><Icon name={n.icon as IconName} size={18} strokeWidth={1.6} /></span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] font-semibold">{n.t}</span>
          <span className="truncate text-[12px] text-[var(--muted)]">{n.s}</span>
        </span>
      </div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------
   Pinned intro: the headline, then the live phone rises to the centre
   and steps through the app's chapters, a giant word behind it.
---------------------------------------------------------------- */
export function V3Hero() {
  const ref = useRef<HTMLElement>(null);
  const phone = useRef<LivePhoneHandle>(null);
  const phoneBox = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const [ch, setCh] = useState(-1);
  // phones: start the phone higher so more of it shows under the headline on first load
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  // the phone starts just under the headline (a fixed small gap on every screen size) and rises from there
  const headBox = useRef<HTMLDivElement>(null);
  const riseBox = useRef<HTMLDivElement>(null);
  const startMV = useMotionValue(-1); // -1 until measured
  useEffect(() => {
    const head = headBox.current, box = riseBox.current;
    if (!head || !box) return;
    // at the start the phone is drawn tilted back and at 86% size, so its visible top sits ~15% of its
    // height below its layout top; subtract that so the visible gap under the headline is ~28px
    const measure = () => {
      const phoneH = (box.querySelector("iframe")?.parentElement as HTMLElement | null)?.offsetHeight ?? 0;
      startMV.set(Math.max(0, head.offsetTop + head.offsetHeight + 28 - box.offsetTop - phoneH * 0.15));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(head); ro.observe(box);
    return () => ro.disconnect();
  }, [reduce]);
  // keep the active chapter pill centred in the (sideways-scrolling) pill bar on small screens
  const pillBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = pillBar.current;
    const btn = el?.querySelectorAll("button")[Math.max(0, ch)] as HTMLElement | undefined;
    if (!el || !btn || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: btn.offsetLeft - (el.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [ch]);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // the chapter pills leave before the next panel slides up over the hero's bottom edge:
  // 1 while there is room, 0 by the time that panel's top (hero bottom minus its overlap) reaches the screen
  const { scrollY } = useScroll();
  const pillsIn = useMotionValue(1);
  const pillsY = useTransform(pillsIn, [0, 1], [28, 0]);
  const [pillsGone, setPillsGone] = useState(false);
  useMotionValueEvent(scrollY, "change", () => {
    const el = ref.current;
    if (!el) return;
    const next = el.nextElementSibling as HTMLElement | null;
    const overlap = next ? Math.max(0, -parseFloat(getComputedStyle(next).marginTop) || 0) : 0;
    const edge = el.getBoundingClientRect().bottom - overlap - window.innerHeight;
    const k = Math.min(1, Math.max(0, (edge - 40) / 260));
    pillsIn.set(k);
    setPillsGone(k === 0);
  });
  const span = 0.8 / CH.length;
  // React state only changes when the chapter changes; everything continuous runs on motion values below
  useMotionValueEvent(p, "change", (x) => setCh(x < 0.2 ? -1 : Math.min(CH.length - 1, Math.floor((x - 0.2) / span))));
  // each chapter plays its flow inside the phone (types and signs in, sends a message, places a call,
  // runs the device check); before chapter one it waits on the sign-in screen. Animations off: plain screens.
  useEffect(() => {
    if (ch < 0) { phone.current?.screen("signin"); return; }
    if (reduce) phone.current?.screen(CH[ch].id as PhoneScreen);
    else phone.current?.flow(CH[ch].id as PhoneFlow);
  }, [ch, reduce]);
  useEffect(() => { phone.current?.theme("dark"); }, []);
  // on every chapter change: a small bump and a light sweep across the screen
  useEffect(() => {
    if (ch < 0 || reduce) return;
    if (phoneBox.current) animate(phoneBox.current, { scale: [0.985, 1.008, 1] }, { duration: 0.7, ease: E });
    if (sweep.current) animate(sweep.current, { x: ["-130%", "130%"], opacity: [0, 0.8, 0] }, { duration: 1, ease: "easeInOut" });
  }, [ch, reduce]);

  const jump = (i: number) => {
    const el = ref.current!;
    const total = el.offsetHeight - window.innerHeight;
    const at = 0.2 + span * (i + 0.5);
    window.scrollTo({ top: el.offsetTop + (i < 0 ? el.offsetHeight - window.innerHeight * 0.4 : total * at), behavior: "smooth" });
  };

  // one spring-smoothed scroll value drives all the continuous motion, so scrolling glides instead of stepping
  const sp = useSpring(p, { stiffness: 120, damping: 30, mass: 0.45 });
  const rise = useTransform(sp, [0, 0.2], [0, 1]);
  const headOut = useTransform(sp, [0.04, 0.2], [0, 1]);
  const local = useTransform(sp, (x) => { // progress inside the current chapter, 0..1
    if (x < 0.2) return 0;
    const c = Math.min(CH.length - 1, Math.floor((x - 0.2) / span));
    return Math.min(1, Math.max(0, (x - 0.2 - c * span) / span));
  });
  const sway = useTransform(local, (l) => Math.sin(l * Math.PI * 2) * 4);
  const phoneY = useTransform([rise, startMV], ([r, s]: number[]) => (s < 0 ? `${(1 - r) * (narrow ? 22 : 62)}%` : `${(1 - r) * s}px`));
  const tilt = useTransform(rise, (r) => (1 - r) * 26);
  const grow = useTransform(rise, (r) => 0.86 + r * 0.14);
  const underGlow = useTransform(rise, (r) => 0.15 + r * 0.3);
  // autoplay countdown for the active pill: -1 when off, otherwise 0..1
  const autoK = useMotionValue(-1);
  const fill = useTransform([local, autoK], ([l, a]: number[]) => `${(a >= 0 ? a : l) * 100}%`);
  const [headGone, setHeadGone] = useState(false);
  useMotionValueEvent(headOut, "change", (x) => setHeadGone(x > 0.6));

  /* Autoplay: a visitor who stops scrolling inside a chapter watches it play out. Once they have been
     idle for a moment, the active pill fills up as a countdown, timed so the chapter's flow in the phone
     finishes and can be read; then the page glides on to the next chapter (after the last one, past the
     intro). Any scroll, touch, click or key resets it; it waits while the phone itself is being used. */
  const lastInput = useRef(0);
  const chStart = useRef(0);
  useEffect(() => {
    lastInput.current = performance.now();
    const on = () => { lastInput.current = performance.now(); };
    const evs = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const;
    evs.forEach((e) => window.addEventListener(e, on, { passive: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, on));
  }, []);
  useEffect(() => {
    chStart.current = performance.now();
    autoK.set(-1);
    if (ch < 0 || reduce) return;
    let raf = 0, from = -1, l0 = 0, gone = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (gone) return;
      const el = ref.current, x = p.get();
      const usingPhone = document.activeElement?.tagName === "IFRAME";
      if (!el || document.hidden || usingPhone || x < 0.2 || x > 0.985 || now - lastInput.current < AUTO_IDLE) {
        from = -1; autoK.set(-1); return;
      }
      // countdown length: what is left of this chapter's flow time, plus time to take it in
      // start from where the visitor actually is in this chapter (the raw scroll, not the lagging spring)
      if (from < 0) { from = now; l0 = Math.min(1, Math.max(0, (x - 0.2 - ch * span) / span)); }
      const wait = Math.max(0, AUTO_DWELL[CH[ch].id] - (now - chStart.current)) + AUTO_READ;
      const k = Math.min(1, (now - from) / wait);
      autoK.set(l0 + (1 - l0) * k);
      if (k < 1) return;
      gone = true;
      const total = el.offsetHeight - window.innerHeight;
      const y = ch < CH.length - 1 ? el.offsetTop + total * (0.2 + span * (ch + 1) + span * 0.06) : el.offsetTop + el.offsetHeight - window.innerHeight * 0.4;
      const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o: object) => void } }).lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 3), force: true });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch, reduce]);

  if (reduce) {
    return (
      <section id="top" className="relative bg-[var(--v3-ink)] px-5 pt-32 pb-24">
        <Headline className="text-[clamp(40px,8.5vw,128px)]" animated={false} />
        <div className="mt-12 flex flex-col items-center gap-6">
          <LivePhone ref={phone} followSiteTheme={false} title={copy.hero.phoneLabel} hint={copy.hero.phoneHint} className="h-[min(70svh,620px)]" />
          <div className="flex flex-wrap justify-center gap-2">
            {CH.map((c, i) => <button key={c.id} type="button" onClick={() => { setCh(i); phone.current?.screen(c.id as PhoneScreen); }}
              className={`rounded-full px-4 py-2 text-[13px] ${ch === i ? "bg-[var(--v3-brand)] text-[var(--v3-brand-on)]" : "bg-[var(--v3-card)]"}`}>{c.title}</button>)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="top" ref={ref} aria-label={copy.hero.lines.join(" ")} className="relative h-[440svh] bg-[var(--v3-ink)]">
      <div className="sticky top-0 h-svh overflow-hidden" style={M_VARS}>
        {/* background: falling ciphertext, rotating light rays, a glow that follows the chapters */}
        <CipherField className="pointer-events-none absolute inset-0 size-full opacity-70 [mask-image:radial-gradient(70%_70%_at_50%_45%,#000_30%,transparent_85%)]" rgbOverride="128, 128, 247" alphaOverride={0.16} />
        <motion.div aria-hidden="true" className="absolute top-[40%] size-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--v3-brand)] blur-[140px]"
          animate={{ left: ch < 0 ? "50%" : `${[42, 58, 46, 54][ch]}%`, opacity: ch < 0 ? 0.12 : 0.22 }} transition={{ duration: 1.4, ease: E }} />
        <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[180vmax] -translate-x-1/2 -translate-y-1/2">
          <svg className="v3-rays size-full" viewBox="-100 -100 200 200">
            {[0, 38, 96, 150, 212, 270, 318].map((a, i) => (
              <line key={a} x1="0" y1="0" x2={Math.cos((a * Math.PI) / 180) * 100} y2={Math.sin((a * Math.PI) / 180) * 100}
                stroke="var(--v3-brand)" strokeOpacity={i % 2 ? 0.08 : 0.16} strokeWidth=".12" />
            ))}
          </svg>
        </div>

        {/* headline */}
        <div ref={headBox} className="absolute inset-x-0 top-[13svh] z-10 px-5" style={{ pointerEvents: headGone ? "none" : undefined }}>
          <Headline className="text-[clamp(40px,8.6vw,132px)]" lift={headOut} />
        </div>

        {/* giant chapter word behind the phone */}
        {/* popLayout: the old word leaves while the new one arrives (mode="wait" queued exits on fast
            scrolling and could leave a stale word over the headline); hidden outright above chapter one */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[calc(80px+(100svh-232px-var(--mph))/2)] -translate-y-1/2 text-center md:top-1/2 transition-opacity duration-300" style={{ opacity: ch < 0 ? 0 : 1 }}>
          <AnimatePresence mode="popLayout">
            {ch >= 0 && <ChapterWord key={ch} text={v.hero.words[ch]} />}
          </AnimatePresence>
        </div>

        {/* notification cards beside the phone (wide screens) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden transition-opacity duration-300 lg:block" style={{ opacity: ch < 0 ? 0 : 1 }}>
          <AnimatePresence mode="popLayout">
            {ch >= 0 && (
              <motion.div key={ch} className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.25 } }}>
                <div className="absolute top-[34%] right-[calc(50%+190px)]"><Note n={v.hero.notes[ch][0]} side="l" i={0} /></div>
                <div className="absolute top-[58%] left-[calc(50%+190px)]"><Note n={v.hero.notes[ch][1]} side="r" i={1} /></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* the phone: rises tilted back, straightens up, sways a little through each chapter */}
        <motion.div ref={riseBox} className="absolute inset-x-0 bottom-0 z-20 flex justify-center [perspective:1400px]" style={{ y: phoneY }}>
          <motion.div className="relative mb-[152px] md:mb-[12svh]" style={{ rotateX: tilt, rotateY: sway, scale: grow, transformStyle: "preserve-3d" }}>
            <motion.div aria-hidden="true" className="absolute -bottom-10 left-1/2 h-24 w-[120%] -translate-x-1/2 rounded-full bg-[var(--v3-brand)] blur-[60px]" style={{ opacity: underGlow }} />
            <div ref={phoneBox} className="relative">
              <LivePhone ref={phone} followSiteTheme={false} title={copy.hero.phoneLabel} hint={copy.hero.phoneHint} className="h-[var(--mph)] md:h-[min(68svh,620px)]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[2%] overflow-hidden rounded-[13%/6%]">
                <div ref={sweep} className="absolute inset-y-0 w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent)] opacity-0" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* chapter pill bar (active pill fills as the chapter plays) + skip */}
        <motion.div className="absolute inset-x-0 bottom-5 z-30 flex flex-wrap items-center justify-center gap-2 px-4" style={{ opacity: pillsIn, y: pillsY, pointerEvents: pillsGone ? "none" : undefined }} inert={pillsGone}>
          <div ref={pillBar} className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-[var(--v3-dark)]/85 p-1.5 backdrop-blur-md [scrollbar-width:none]">
            {CH.map((c, i) => (
              <button key={c.id} type="button" onClick={() => jump(i)}
                className={`relative shrink-0 overflow-hidden rounded-full px-4 py-2 text-[13px] transition-colors ${ch === i ? "text-[var(--v3-brand-on)]" : "text-[var(--muted)] hover:text-[var(--text)]"}`}>
                {ch === i && <motion.span layoutId="v3-ch" className="absolute inset-0 rounded-full bg-[var(--v3-brand)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                {ch === i && <motion.span className="absolute inset-y-0 left-0 bg-white/25" style={{ width: fill }} />}
                <span className="relative">{v.hero.words[i]}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => jump(-1)} className="rounded-full border border-white/10 bg-[var(--v3-card)] px-5 py-3 text-[13px] font-semibold transition-colors hover:bg-[var(--v3-card-2)]">{v.hero.skip}</button>
        </motion.div>
      </div>
    </section>
  );
}
