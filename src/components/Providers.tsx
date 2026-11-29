"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";

export type ThemePref = "system" | "light" | "dark";
/* full: everything, the default for every visitor (src/lib/theme-init.ts). off: the visitor switched
   animations off with the header toggle. calm (no smooth-scroll inertia) is kept as a level but not set by default. */
export type MotionLevel = "full" | "calm" | "off";
type ThemeCtx = {
  pref: ThemePref; theme: "light" | "dark"; setPref: (p: ThemePref) => void;
  booted: boolean; setBooted: (b: boolean) => void;
  motion: MotionLevel; setMotionOn: (on: boolean) => void;
};
const Ctx = createContext<ThemeCtx>({
  pref: "dark", theme: "dark", setPref: () => {}, booted: false, setBooted: () => {}, motion: "full", setMotionOn: () => {},
});
export const useTheme = () => useContext(Ctx);
export const useMotion = () => { const { motion, setMotionOn } = useContext(Ctx); return { motion, setMotionOn }; };

function resolve(p: ThemePref): "light" | "dark" {
  if (p !== "system") return p;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>("dark");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [booted, setBooted] = useState(false);
  // null until the head script's decision is read, so nothing motion-specific starts on a guess
  const [motionState, setMotionState] = useState<MotionLevel | null>(null);
  const motion: MotionLevel = motionState ?? "full";

  // Pick up what the inline head script already decided.
  useEffect(() => {
    const d = document.documentElement;
    setPrefState((d.dataset.pref as ThemePref) || "dark");
    setTheme((d.dataset.theme as "light" | "dark") || "dark");
    const m = (d.dataset.motion as MotionLevel) || "full";
    setMotionState(m);
    // No loader this time (already played, or animations off): the page is ready now.
    if (d.dataset.booted || m === "off") { d.dataset.booted = "1"; setBooted(true); }
  }, []);

  const setPref = useCallback((p: ThemePref) => {
    const t = resolve(p);
    const d = document.documentElement;
    d.dataset.pref = p;
    d.dataset.theme = t;
    try { localStorage.setItem("enc-theme", p); } catch {}
    setPrefState(p);
    setTheme(t);
  }, []);

  const setMotionOn = useCallback((on: boolean) => {
    const m: MotionLevel = on ? "full" : "off";
    document.documentElement.dataset.motion = m;
    try { localStorage.setItem("enc-motion", on ? "on" : "off"); } catch {}
    setMotionState(m);
  }, []);

  // Follow the OS while "System" is chosen.
  useEffect(() => {
    if (pref !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setPref("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [pref, setPref]);

  // Smooth scrolling at full motion only. Held still while the loader plays.
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => { if (booted) lenisRef.current?.start(); }, [booted]);
  useEffect(() => {
    if (motionState !== "full") return;
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -88 } });
    (window as unknown as { lenis?: Lenis }).lenis = lenis;
    lenisRef.current = lenis;
    if (!document.documentElement.dataset.booted) lenis.stop();
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, [motionState]);

  return (
    <Ctx.Provider value={{ pref, theme, setPref, booted, setBooted, motion, setMotionOn }}>
      {/* Motion follows the site's own setting, not the raw OS flag (see MotionLevel). */}
      <MotionConfig reducedMotion={motion === "off" ? "always" : "never"}>{children}</MotionConfig>
    </Ctx.Provider>
  );
}
