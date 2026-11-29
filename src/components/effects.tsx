"use client";
import { useEffect, useRef } from "react";
import { useReduced } from "@/lib/scroll";

const HEX = "0123456789abcdef";

/* ---------------------------------------------------------------
   CipherField: the film's falling ciphertext, drawn very faintly
   behind the whole page on one canvas. Pauses when the tab is
   hidden; a single still frame when animations are off.
---------------------------------------------------------------- */
export function CipherField({ className = "pointer-events-none fixed inset-0 z-0 h-full w-full", rgbOverride, alphaOverride }:
  { className?: string; rgbOverride?: string; alphaOverride?: number } = {}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReduced();
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const STEP = 22;
    let w = 0, h = 0, dpr = 1, cols: { y: number; v: number; on: boolean }[] = [];
    let rgb = "165,165,255", alpha = 0.13;

    const readTheme = () => {
      const s = getComputedStyle(document.documentElement);
      rgb = rgbOverride || s.getPropertyValue("--rain").trim() || rgb;
      alpha = alphaOverride || parseFloat(s.getPropertyValue("--rain-alpha")) || alpha;
      ctx.clearRect(0, 0, w, h);
      if (reduce) still();
    };
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      cols = Array.from({ length: Math.ceil(w / STEP) }, () => ({ y: Math.random() * h, v: 0.6 + Math.random() * 0.9, on: Math.random() < 0.42 }));
      if (reduce) still();
    };
    const still = () => {
      ctx.clearRect(0, 0, w, h);
      for (let x = 0; x < cols.length; x++) for (let y = 0; y < h; y += STEP) {
        if (Math.random() > 0.08) continue;
        ctx.fillStyle = `rgba(${rgb},${alpha * Math.random()})`;
        ctx.fillText(HEX[(Math.random() * 16) | 0], x * STEP + STEP / 2, y);
      }
    };

    resize();
    readTheme();
    const mo = new MutationObserver(readTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", resize);
    if (reduce) return () => { mo.disconnect(); window.removeEventListener("resize", resize); };

    let raf = 0, last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 70 || document.hidden) return;
      last = t;
      // fade what's there
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        if (!col.on) continue;
        ctx.fillStyle = `rgba(${rgb},${alpha * (0.5 + Math.random() * 0.5)})`;
        ctx.fillText(HEX[(Math.random() * 16) | 0], i * STEP + STEP / 2, col.y);
        col.y += STEP * col.v;
        if (col.y > h + 40) { col.y = -20; col.on = Math.random() < 0.5; col.v = 0.6 + Math.random() * 0.9; }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); window.removeEventListener("resize", resize); };
  }, [reduce, rgbOverride, alphaOverride]);
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
