"use client";
import copy from "@/content/en.json";
import { useMotion } from "./Providers";
import { Icon } from "./ui";

/* Animations on/off. On by default for every visitor; off is the visitor's own choice (remembered). */
export function MotionSwitch() {
  const { motion, setMotionOn } = useMotion();
  const t = copy.nav.motion;
  const on = motion !== "off";
  return (
    <button type="button" aria-pressed={!on} aria-label={t.label} title={on ? t.turnOff : t.turnOn}
      onClick={() => setMotionOn(!on)}
      className="group relative grid size-11 place-items-center rounded-pill bg-seg-track text-muted transition-colors hover:text-text">
      <Icon name={on ? "pause" : "sparkle"} size={17} className="relative" />
      {on && (
        <span aria-hidden="true" className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)] motion-dot" />
      )}
    </button>
  );
}
