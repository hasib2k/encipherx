"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "./Providers";

export type PhoneScreen = "signin" | "chats" | "calls" | "settings" | "device" | "convo" | "call";
/* flow: play the app's own walkthrough for a chapter (sign in, send a message, place a call, run the device check) */
export type PhoneFlow = "signin" | "chats" | "calls" | "device";
export type LivePhoneHandle = { screen: (s: PhoneScreen, text?: string) => void; theme: (t: "light" | "dark") => void; flow: (f: PhoneFlow) => void };

/* The real app prototype (public/app/index.html) running in a same-origin frame.
   Until the visitor taps it, a clear layer sits on top so page scrolling and
   touch gestures keep working; tapping hands the phone over. */
export const LivePhone = forwardRef<LivePhoneHandle, {
  className?: string; title: string; hint?: string; lazy?: boolean; followSiteTheme?: boolean;
}>(function LivePhone({ className = "", title, hint, lazy = false, followSiteTheme = true }, ref) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const queue = useRef<object[]>([]);
  const { theme, motion: motionLevel } = useTheme();
  const [active, setActive] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const srcRef = useRef<string | null>(null);

  // Decide the start theme and motion level on the client so the frame boots right.
  // Motion goes in the query (not the hash) so switching it reloads the frame.
  useEffect(() => {
    const d = document.documentElement.dataset;
    // Production uses the folder URL: Vercel serves exported .html files at clean URLs, so the literal
    // /app/index.html is a 404 there. The dev server only serves public files by their exact name.
    const base = process.env.NODE_ENV === "development" ? "/app/index.html" : "/app/";
    const next = `${base}?m=${d.motion === "off" ? "off" : "on"}#embed&theme=${d.theme || "dark"}`;
    if (srcRef.current === next) return;
    srcRef.current = next;
    ready.current = false;
    setSrc(next);
  }, [motionLevel]);

  const send = useCallback((msg: object) => {
    const w = frame.current?.contentWindow;
    if (!w || !ready.current) { queue.current.push(msg); return; }
    w.postMessage(msg, window.location.origin);
  }, []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if ((e.data as { type?: string })?.type === "app-ready") {
        ready.current = true;
        queue.current.splice(0).forEach((m) => frame.current?.contentWindow?.postMessage(m, window.location.origin));
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => { if (followSiteTheme && src) send({ type: "theme", mode: theme }); }, [theme, followSiteTheme, send, src]);

  useImperativeHandle(ref, () => ({
    screen: (s, text) => send({ type: "screen", screen: s, text }),
    theme: (t) => send({ type: "theme", mode: t }),
    flow: (f) => send({ type: "flow", name: f }),
  }), [send]);

  return (
    <div className={`relative aspect-[414/868] ${className}`}>
      {src && (
        <iframe ref={frame} src={src} title={title} loading={lazy ? "lazy" : "eager"}
          className="absolute inset-0 h-full w-full border-0 bg-transparent" style={{ colorScheme: "normal" }} />
      )}
      <AnimatePresence>
        {!active && (
          <motion.button type="button" onClick={() => setActive(true)} aria-label={`${title}. Activate to use it.`}
            exit={{ opacity: 0 }} className="group absolute inset-0 z-10 flex cursor-pointer items-end justify-center rounded-[13%/6%] pb-[13%]">
            {hint && (
              <span className="rounded-pill bg-[var(--hdr-bg)] px-4 py-2 text-[13px] font-semibold text-text opacity-0 shadow-[var(--shadow)] backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                {hint}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
});
