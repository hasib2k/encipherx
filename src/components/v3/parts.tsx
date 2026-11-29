"use client";
import { createContext, forwardRef, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import copy from "@/content/en.json";
import MARK from "@/lib/mark-paths.json";
import { useReduced } from "@/lib/scroll";
import { Icon, type IconName } from "../ui";

export const E = [0.22, 1, 0.36, 1] as const;
export const pad = (n: number) => String(n).padStart(2, "0");
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ---------------------------------------------------------------
   Panel: a rounded-top block that sticks once its bottom reaches the
   bottom of the screen, so the next panel slides up over it.
---------------------------------------------------------------- */
type Tone = "ink" | "dark" | "paper" | "paper2" | "brand";
const TONE: Record<Tone, string> = {
  ink: "bg-[var(--v3-ink)] text-[var(--text)]",
  dark: "bg-[var(--v3-dark)] text-[var(--text)]",
  paper: "bg-[var(--v3-paper)] text-[var(--v3-on-paper)]",
  paper2: "bg-[var(--v3-paper-2)] text-[var(--v3-on-paper)]",
  brand: "bg-[var(--v3-brand)] text-[var(--v3-brand-on)]",
};

export function Panel({ tone, id, className = "", children, sticky = true, label }:
  { tone: Tone; id?: string; className?: string; children: ReactNode; sticky?: boolean; label?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [top, setTop] = useState(0);
  const reduce = useReduced();
  useIso(() => {
    if (!sticky) return;
    const el = ref.current!;
    const fit = () => setTop(Math.min(0, window.innerHeight - el.offsetHeight));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [sticky]);
  return (
    <section ref={ref} id={id} aria-label={label}
      style={sticky && !reduce ? { position: "sticky", top } : undefined}
      className={`v3-panel relative -mt-11 overflow-clip max-md:-mt-6 ${TONE[tone]} ${className}`}>
      {children}
    </section>
  );
}

/* Small label with a dot, as used above most blocks. */
export function Label({ children, tone = "dark", className = "" }: { children: ReactNode; tone?: "dark" | "paper"; className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 text-[13px] font-medium ${tone === "paper" ? "text-[var(--v3-muted-paper)]" : "text-[var(--muted)]"} ${className}`}>
      {children}
    </p>
  );
}

/* Rounded square tile holding an icon (or the Encipher mark). */
export function Tile({ icon, className = "", size = 22, tone = "brand" }: { icon: IconName | "mark"; className?: string; size?: number; tone?: "brand" | "dark" }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center rounded-[18%] ${tone === "brand" ? "border border-current/15 bg-current/[0.05]" : "bg-[var(--v3-on-paper)] text-[var(--v3-brand)]"} ${className}`}>
      {icon === "mark" ? <MarkGlyph className="h-[58%] w-auto" /> : <Icon name={icon} size={size} strokeWidth={1.6} />}
    </span>
  );
}

/* Encipher padlock-bubble mark, single colour (currentColor). */
export function MarkGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-2 -2 64 114" className={className} fill="currentColor" aria-hidden="true">
      {MARK.map((d) => <path key={d.slice(0, 12)} d={d} />)}
    </svg>
  );
}

/* Highlight band with huge scrolling words. */
export function MarqueeBand({ words, id }: { words: string[]; id?: string }) {
  const reduce = useReduced();
  const run = [...words, ...words];
  return (
    <Panel tone="brand" sticky={false} id={id} className="py-10 md:py-14" label={words.join(", ")}>
      <div className={`flex w-max ${reduce ? "" : "v3-marquee"}`} aria-hidden="true">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {run.map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-[0.35em] pr-[0.35em] text-[clamp(56px,10vw,150px)] v3-display">
                {w}
                {i % 2 === 0
                  ? <Tile icon="mark" className="size-[0.82em] rounded-[22%] !bg-[var(--v3-brand-on)] !text-[var(--v3-brand)]" />
                  : <span className="text-[0.4em]">⬢</span>}
              </span>
            ))}
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ---------------------------------------------------------------
   Film dialog, shared: any button can open it at a chapter time.
   Tapping outside the video closes it. Page scrolling pauses while it is open,
   and any other video on the page (the inline film) pauses when it opens.
   The open/close fade and lift live in globals.css (.v3-dialog).
---------------------------------------------------------------- */
const FilmCtx = createContext<(t?: number) => void>(() => {});
export const useFilm = () => useContext(FilmCtx);
type LenisLike = { stop: () => void; start: () => void };
const lenis = () => (window as unknown as { lenis?: LenisLike }).lenis;

/* Native controls are switched on only once the video knows its length: WebKit's controls throw
   (RangeError from a Temporal.Duration) when they render a video whose duration is still NaN. */
export function FilmProvider({ children }: { children: ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [known, setKnown] = useState(false);
  const open = useCallback((t = 0) => {
    document.querySelectorAll("video").forEach((x) => { if (x !== vid.current) x.pause(); });
    dlg.current?.showModal();
    lenis()?.stop();
    const v = vid.current;
    if (!v) return;
    const go = () => { v.currentTime = t; v.play().catch(() => {}); };
    if (v.readyState >= 1) go(); else { v.addEventListener("loadedmetadata", go, { once: true }); v.load(); }
  }, []);
  const close = useCallback(() => { vid.current?.pause(); dlg.current?.close(); }, []);
  return (
    <FilmCtx.Provider value={open}>
      {children}
      <dialog ref={dlg} aria-label={copy.film.title}
        onClose={() => { vid.current?.pause(); lenis()?.start(); }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="v3-dialog m-auto w-[min(1100px,92vw)] overflow-visible bg-transparent p-0 text-[var(--text)]">
        <button type="button" onClick={close} aria-label={copy.v3.film.close}
          className="absolute -top-14 right-0 grid size-11 place-items-center rounded-full bg-[var(--v3-card)] transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-[var(--v3-card-2)]"><Icon name="close" size={18} /></button>
        <video ref={vid} controls={known} onLoadedMetadata={() => setKnown(true)} playsInline preload="none" poster="/video/poster.jpg" className="aspect-video w-full rounded-[18px] bg-black shadow-[0_40px_120px_-20px_rgba(0,0,0,.7)]" controlsList="nodownload">
          <source src="/video/encipher-x-film-720p.mp4" type="video/mp4" />
          {copy.film.fallback}
        </video>
      </dialog>
    </FilmCtx.Provider>
  );
}

/* The film, playing right in the page. The poster and play button fade away on play and come
   back when it ends; it pauses itself once scrolled mostly out of view. play() is exposed so
   another button in the same section can start it. */
export type InlineFilmHandle = { play: () => void };
export const InlineFilm = forwardRef<InlineFilmHandle, { className?: string }>(function InlineFilm({ className = "" }, ref) {
  const vid = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [known, setKnown] = useState(false);
  const play = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    setOn(true);
    v.play().catch(() => setOn(false));
  }, []);
  useImperativeHandle(ref, () => ({ play }), [play]);
  useEffect(() => {
    const v = vid.current;
    if (!on || !v) return;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [on]);
  return (
    <div className={`relative aspect-video overflow-hidden rounded-[28px] bg-black ${className}`}>
      <video ref={vid} playsInline preload="none" poster="/video/poster.jpg" controls={on && known} controlsList="nodownload" onLoadedMetadata={() => setKnown(true)}
        onEnded={() => { setOn(false); if (vid.current) vid.current.currentTime = 0; }}
        className="absolute inset-0 size-full object-contain" aria-label={copy.film.title}>
        <source src="/video/encipher-x-film-720p.mp4" type="video/mp4" />
        {copy.film.fallback}
      </video>
      <AnimatePresence>
        {!on && (
          <motion.button key="cover" type="button" onClick={play} aria-label={copy.film.playLabel}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.6, ease: E }}
            className="group absolute inset-0 cursor-pointer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/video/poster.jpg" alt="" className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-[var(--v3-brand)] text-[var(--v3-brand-on)] shadow-[0_10px_40px_rgba(0,0,0,.4)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110">
                <span aria-hidden="true" className="v3-ping absolute inset-0 rounded-full border border-[var(--v3-brand)]" />
                <Icon name="play" size={24} />
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
});

/* Email field that hands the address to the demo form and scrolls there. */
export function EmailToDemo({ placeholder, cta, dark = true }: { placeholder: string; cta: string; dark?: boolean }) {
  const [v, setV] = useState("");
  return (
    <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("v3-demo-email", { detail: v }));
      document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
    }}>
      <input type="email" value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className={`h-14 min-w-0 shrink-0 rounded-full px-6 text-[16px] outline-none sm:flex-1 md:h-16 transition-shadow focus:shadow-[0_0_0_2px_var(--v3-brand)] ${dark ? "bg-[var(--v3-card)] text-[var(--text)] placeholder:text-[var(--faint)]" : "bg-[color-mix(in_oklab,var(--v3-brand-on)_12%,transparent)] text-[var(--v3-brand-on)] placeholder:text-[var(--v3-brand-on)]/60"}`} />
      <button type="submit" className={`v3-pill max-sm:h-14 ${dark ? "v3-pill-brand" : "v3-pill-dark"}`}>{cta}</button>
    </form>
  );
}

/* Fade-up on first view. */
export function Rise({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: E }}>{children}</motion.div>
  );
}
