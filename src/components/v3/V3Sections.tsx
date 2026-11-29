"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import copy from "@/content/en.json";
import { useReduced } from "@/lib/scroll";
import { Icon, type IconName } from "../ui";
import { DemoForm } from "./DemoForm";
import { EncipherLockup } from "./Lockup";
import MARK from "@/lib/mark-paths.json";
import { E, EmailToDemo, InlineFilm, type InlineFilmHandle, Label, MarqueeBand, Panel, Rise, Tile, pad, useFilm } from "./parts";

const v = copy.v3;
const LOCKS = copy.locks.groups.flatMap((g) => g.items);
/* icons for the "In the app" list (username sign-in, no phone number, chat requests, verified badge, calls, device checks) */
const APP_ICONS: IconName[] = ["users", "ban", "chat", "badge", "phone", "shield"];
/* icons for "What it protects": message content, the network, the server; then a compromised phone, people in the chat, who talks to whom */
const PROTECT_ICONS: IconName[] = ["lock", "globe", "server", "phone", "users", "eye"];

/* ---------- shared art ---------- */
function Mark3D({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/encipher-mark-3d.webp" alt="" width={328} height={584} className={`h-auto drop-shadow-[0_30px_60px_rgba(128,128,247,.35)] ${className}`} />;
}

/* The seven locks as a security dial: seven thin rings around the Encipher mark, each carrying
   one lock (a glowing node) and turning slowly at its own speed; a fixed tick ring frames it,
   with seven longer ticks, and a soft pulse breathes out of the centre. */
const RING_R = [40, 51, 62, 73, 84, 95, 106];
function LockRings({ className = "" }: { className?: string }) {
  const reduce = useReduced();
  const ticks = Array.from({ length: 84 }, (_, i) => {
    const major = i % 12 === 0;
    const a = ((i * 360) / 84 - 90) * (Math.PI / 180);
    const r1 = 114, r2 = major ? 121 : 117;
    return { major, x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2 };
  });
  return (
    <svg viewBox="-125 -125 250 250" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lr-core" r="0.5">
          <stop offset="0" stopColor="var(--v3-brand)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--v3-brand)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="70" fill="url(#lr-core)" />
      {ticks.map((t, i) => (
        <line key={i} x1={t.x1.toFixed(1)} y1={t.y1.toFixed(1)} x2={t.x2.toFixed(1)} y2={t.y2.toFixed(1)}
          stroke="var(--v3-brand)" strokeOpacity={t.major ? 0.8 : 0.25} strokeWidth={t.major ? 1.4 : 0.8} strokeLinecap="round" />
      ))}
      {RING_R.map((r, i) => (
        <g key={r} className={reduce ? "" : "orbit"}
          style={{ transformBox: "view-box", transformOrigin: "0 0", ["--dur" as string]: `${36 + i * 9}s`, ["--dir" as string]: i % 2 ? "reverse" : "normal", rotate: `${i * 51}deg` }}>
          <circle r={r} fill="none" stroke="var(--v3-brand)" strokeOpacity={0.5 - i * 0.05} strokeWidth="0.8" strokeDasharray={i % 3 === 1 ? "2 4" : undefined} />
          <circle cy={-r} r="6" fill="var(--v3-brand)" fillOpacity=".18" />
          <circle cy={-r} r="2.6" fill="var(--v3-brand-hi)" />
        </g>
      ))}
      {!reduce && (
        <circle r="26" fill="none" stroke="var(--v3-brand)" strokeWidth="1">
          <animate attributeName="r" values="26;38" dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values=".7;0" dur="2.8s" repeatCount="indefinite" />
        </circle>
      )}
      <circle r="26" fill="var(--v3-brand)" />
      <circle r="26" fill="none" stroke="white" strokeOpacity=".35" strokeWidth=".8" />
      <svg x="-8.5" y="-15" width="17" height="30" viewBox="-2 -2 64 114" fill="var(--v3-brand-on)">
        {MARK.map((d) => <path key={d.slice(0, 12)} d={d} />)}
      </svg>
    </svg>
  );
}

function ArtCard({ kind, className = "" }: { kind: number; className?: string }) {
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-[28px] bg-[var(--v3-dark)] text-white ${className}`}>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,color-mix(in_oklab,var(--v3-brand)_30%,transparent),transparent_70%)]" />
      <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="50" y1="0" x2="50" y2="100" stroke="var(--v3-brand)" strokeOpacity=".35" strokeWidth=".3" strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />
      </svg>
      {kind === 0 && <Mark3D className="relative w-[34%]" />}
      {kind === 1 && <LockRings className="relative w-[78%] max-w-[440px]" />}
      {kind === 2 && <span className="relative text-[clamp(80px,9vw,140px)] font-light text-[var(--v3-brand)]">@</span>}
      {kind === 3 && <span className="relative grid size-[38%] place-items-center rounded-full border border-[var(--v3-brand)]/40 text-[var(--v3-brand)]"><Icon name="wifiOff" size={64} strokeWidth={1.5} /></span>}
      {kind === 4 && (
        <ul className="relative flex w-[72%] flex-col gap-2.5">
          {copy.admin.people.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-[var(--v3-card)] px-4 py-3 text-[13px]">
              <span className="grid size-8 place-items-center rounded-full bg-[var(--v3-card-2)] text-[11px] font-semibold text-white/75">{p.name.split(" ").map((w) => w[0]).join("")}</span>
              <span className="flex-1">{p.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${i === 2 ? "bg-[var(--danger)]/15 text-[var(--danger)]" : "bg-[var(--v3-brand)]/20 text-[var(--v3-brand-hi)]"}`}>{i === 2 ? copy.admin.status.removed : copy.admin.status.active}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- 1. two image cards ---------- */
export function V3Cards() {
  return (
    <Panel tone="dark" className="px-4 pt-6 pb-20 md:px-6 md:pb-24" label={v.cards.map((c) => c.title).join(", ")}>
      <div className="grid gap-4 md:grid-cols-2">
        {v.cards.map((c, i) => (
          <Rise key={c.title} delay={i * 0.08} className="flex flex-col gap-5">
            <div className="relative grid aspect-[16/9] place-items-center overflow-hidden rounded-[28px] bg-[var(--v3-card)]">
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_60%,color-mix(in_oklab,var(--v3-brand)_32%,transparent),transparent_70%)]" />
              {i === 0 ? <Mark3D className="relative w-[18%]" /> : <LockRings className="relative w-[34%]" />}
            </div>
            <h2 className="v3-display text-[clamp(26px,2.6vw,40px)]">{c.title}</h2>
            <p className="max-w-[36em] text-[15px] text-[var(--muted)]">{c.body}</p>
            <a href={c.href} className="v3-pill v3-pill-brand w-full">{c.cta}</a>
          </Rise>
        ))}
      </div>
    </Panel>
  );
}

export function V3Marquee1() { return <MarqueeBand words={v.marquee1} />; }

/* ---------- 2. about ---------- */
export function V3About() {
  const a = v.about;
  return (
    <Panel tone="dark" id="about" className="px-5 pt-20 pb-24 md:px-10 md:pt-24 md:pb-32" label={a.label}>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        <Label>{a.label}</Label>
        <Rise><p className="v3-display text-[clamp(26px,3.2vw,52px)] !leading-[1.05]">{a.statement}</p></Rise>
      </div>
      <div className="mt-16 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        <Label>{a.label2}</Label>
        <div className="grid gap-8 lg:grid-cols-2">
          <span className="hidden lg:block" />
          <div className="flex flex-col gap-6">
            <p className="text-[15px] text-[var(--muted)]">{a.body}</p>
            <EmailToDemo placeholder={a.placeholder} cta={a.cta} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 3. features: stacked accordion cards ---------- */
/* Opening a card closes the open one above it, so this sticky panel gets shorter and the next panel
   would ride up over it (or the card would jump under the nav). While the cards animate, keep the
   page still: hold the next panel's overlap where it was and stop the clicked card's header drifting up. */
function holdPlace(sum: HTMLElement) {
  const panel = sum.closest("section");
  if (!panel) return;
  const next = panel.nextElementSibling as HTMLElement | null;
  const gap = () => (next ? panel.getBoundingClientRect().bottom - next.getBoundingClientRect().top : 0);
  const base = gap(), y0 = sum.getBoundingClientRect().top, t0 = performance.now();
  const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o: object) => void } }).lenis;
  const by = (dy: number) => { if (lenis) lenis.scrollTo(window.scrollY + dy, { immediate: true, force: true }); else window.scrollBy(0, dy); };
  const tick = () => {
    const over = gap() - base;
    if (over > 0.5) by(-over);
    else { const drift = sum.getBoundingClientRect().top - y0; if (drift < -0.5) by(drift); }
    if (performance.now() - t0 < 900) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function V3Features() {
  const hrefs = ["#inside", "#places", "#inside", "#inside", "#demo"];
  return (
    <Panel tone="paper2" id="features" className="px-3 pt-14 pb-20 md:px-6 md:pt-16 md:pb-24" label="Features">
      <div className="v3-acc flex flex-col gap-3">
        {v.features.map((f, i) => (
          <details key={f.title} name="v3-feature" open={i === 0} className="group rounded-[28px] bg-[#f8f9fd] text-[var(--v3-on-paper)] shadow-[0_1px_0_rgba(14,16,48,.06)]">
            <summary onClick={(e) => holdPlace(e.currentTarget)} className="flex items-center gap-4 p-4 md:gap-6 md:p-6">
              <Tile icon={f.icon as IconName} className="size-12 md:size-16" size={24} />
              <h3 className="v3-display flex-1 text-[clamp(22px,4vw,60px)]">{f.title}</h3>
              <span className="v3-display text-[clamp(28px,4vw,60px)] text-[var(--v3-on-paper)]/15">{pad(i + 1)}</span>
            </summary>
            <div className="grid gap-6 px-4 pb-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-10 md:px-6 md:pb-6">
              <div className="flex flex-col gap-5">
                <p className="border-b border-[var(--v3-on-paper)]/10 pb-4 text-[13px] text-[var(--v3-muted-paper)]">{v.featureLabel}</p>
                <p className="text-[15px] leading-[1.7]">{f.body}</p>
                <ul className="flex flex-col gap-2">
                  {f.points.map((pt, k) => (
                    <li key={pt} className="flex items-center gap-3 text-[14px]">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--v3-brand)]/15 text-[var(--v3-brand)]"><Icon name={f.pointIcons[k] as IconName} size={15} /></span>{pt}
                    </li>
                  ))}
                </ul>
                <a href={hrefs[i]} className="v3-pill v3-pill-dark mt-auto justify-between">{f.cta}<Icon name="plus" size={18} /></a>
              </div>
              <ArtCard kind={i} className="aspect-[4/3] md:aspect-auto md:min-h-[340px]" />
            </div>
          </details>
        ))}
      </div>
    </Panel>
  );
}

export function V3Marquee2() { return <MarqueeBand words={v.marquee2} />; }

/* ---------- 4. inside: two information blocks ----------
   Wide screens: the art card on one side (it stays in view while you read), the heading and
   details on the other; the second block is mirrored. Phones: heading, a shorter art card, details. */
function InsideHead({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex flex-col gap-4">
      <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.08em] text-[var(--v3-brand)]">
        {pad(n)}<span className="h-px w-10 bg-current opacity-50" />
      </span>
      <h2 className="v3-display text-[clamp(34px,4.4vw,68px)]">{title}</h2>
    </div>
  );
}

function InsideBlock({ n, title, art, flip = false, children }: { n: number; title: string; art: number; flip?: boolean; children: React.ReactNode }) {
  const side = flip ? { text: "lg:col-start-1", art: "lg:col-start-8" } : { text: "lg:col-start-6", art: "lg:col-start-1" };
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-8">
      <Rise className={`lg:col-span-7 lg:row-start-1 ${side.text}`}><InsideHead n={n} title={title} /></Rise>
      <div className={`lg:sticky lg:top-28 lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:self-start ${side.art}`}>
        <ArtCard kind={art} className="aspect-[4/3] lg:aspect-[4/5]" />
      </div>
      <div className={`flex flex-col gap-7 lg:col-span-7 lg:row-start-2 lg:self-start ${side.text}`}>{children}</div>
    </div>
  );
}

export function V3Inside() {
  const s = v.inside;
  const points = copy.app.chapters.flatMap((c) => c.points).filter((_, i) => [1, 2, 4, 5, 9, 12].includes(i));
  const line = "border-[var(--v3-on-paper)]/10";
  return (
    <Panel tone="paper" id="inside" className="px-5 pt-20 pb-24 md:px-10 md:pt-24 md:pb-32" label={`${s.aTitle}, ${s.bTitle}`}>
      <InsideBlock n={1} title={s.aTitle} art={0}>
        <p className="text-[clamp(18px,1.5vw,22px)] leading-[1.5] font-medium">{s.aBody[0]}</p>
        {s.aBody.slice(1).map((t) => <p key={t} className="text-[15px] leading-[1.75] text-[var(--v3-muted-paper)]">{t}</p>)}
        <div className={`grid grid-cols-2 border-y ${line}`}>
          {s.stats.map((st, i) => (
            <div key={st.n} className={`flex flex-col gap-2 py-6 ${i ? `border-l ${line} pl-6` : "pr-6"}`}>
              <span className="text-[clamp(36px,3.4vw,52px)] leading-none font-semibold tracking-[-0.03em]">{st.n}</span>
              <span className="text-[13px] text-[var(--v3-muted-paper)]">{st.l}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-5 rounded-[24px] bg-[var(--v3-paper-2)] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[34em] text-[14px] font-medium">{s.aNote}</p>
          <a href="#compare" className="v3-pill v3-pill-dark shrink-0 justify-between gap-4">{s.aCta}<span className="grid size-7 place-items-center rounded-full bg-[var(--v3-brand)] text-[var(--v3-brand-on)]"><Icon name="arrow" size={14} /></span></a>
        </div>
      </InsideBlock>

      <div className={`my-20 border-t ${line} md:my-24`} />

      <InsideBlock n={2} title={s.bTitle} art={1} flip>
        <p className="text-[clamp(18px,1.5vw,22px)] leading-[1.5] font-medium">{s.bLead}</p>
        <ul className={`grid border-t ${line} sm:grid-cols-2 sm:gap-x-8`}>
          {points.map((pt, k) => (
            <li key={pt} className={`flex items-center gap-4 border-b ${line} py-4 text-[14px]`}>
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-[var(--v3-on-paper)]/12 bg-white/55 text-[var(--v3-on-paper)]"><Icon name={APP_ICONS[k]} size={18} strokeWidth={1.6} /></span>{pt}
            </li>
          ))}
        </ul>
        <div className="grid gap-3 sm:grid-cols-2">
          {s.price.map((pr, i) => (
            <div key={pr.n} className={`flex flex-col gap-2 rounded-[24px] p-6 ${i ? "bg-[var(--v3-paper-2)]" : "bg-[var(--v3-brand)] text-[var(--v3-brand-on)]"}`}>
              <span className="text-[clamp(26px,2.2vw,34px)] leading-none font-semibold tracking-[-0.03em]">{pr.n}</span>
              <span className="text-[13px] opacity-80">{pr.l}</span>
            </div>
          ))}
        </div>
      </InsideBlock>
    </Panel>
  );
}

/* ---------- 5. call-to-action band: marquee, film, demo ---------- */
export function V3Bait() {
  const b = v.bait;
  const inline = useRef<InlineFilmHandle>(null);
  const filmBox = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  // "Watch" plays the film in place; if the player is off screen (phones: it sits above), glide to it first
  const watch = () => {
    const el = filmBox.current;
    inline.current?.play();
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight) {
      const lenis = (window as unknown as { lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).lenis;
      if (lenis) lenis.scrollTo(el, { offset: -110, duration: 1.1 }); else el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  const run = Array.from({ length: 6 }, () => b.marquee);
  return (
    <Panel tone="brand" className="pt-10 pb-20 md:pb-24" label={b.marquee}>
      <div aria-hidden="true" className="overflow-hidden">
        <div className={`flex w-max ${reduce ? "" : "v3-marquee"}`}>
          {[0, 1].map((k) => <span key={k} className="v3-display shrink-0 pr-[0.3em] text-[clamp(48px,7.5vw,116px)]">{run.join(" / ")} /</span>)}
        </div>
      </div>
      <div className="mt-10 grid gap-4 px-4 md:px-6 lg:grid-cols-2">
        <Rise className="flex flex-col gap-4">
          <div ref={filmBox}><InlineFilm ref={inline} /></div>
          <EmailToDemo placeholder={b.placeholder} cta={b.cta} dark={false} />
        </Rise>
        <Rise delay={0.08} className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4 rounded-[24px] px-2 py-3">
            <span className="text-[clamp(20px,1.8vw,26px)] font-bold uppercase">{b.film}</span>
            <button type="button" onClick={watch} className="group flex items-center gap-3 text-[14px] font-semibold">{b.filmCta} {copy.film.duration}<span className="grid size-10 place-items-center rounded-full bg-[var(--v3-brand-on)] text-[var(--v3-brand)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"><Icon name="play" size={14} /></span></button>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-6 rounded-[28px] bg-[var(--v3-brand-on)] p-6 text-[var(--text)] md:p-8">
            <div className="flex items-start justify-between gap-4">
              <p className="v3-display text-[clamp(24px,2.4vw,36px)]">{b.demoTitle}</p>
              <Tile icon="phone" className="size-12" />
            </div>
            <p className="text-[15px] text-[var(--muted)]">{b.demoBody}</p>
            <div className="flex flex-wrap gap-2">
              {copy.v3.demo.options.slice(0, 5).map((o) => <span key={o} className="rounded-full bg-white/8 px-4 py-2 text-[13px]">{o}</span>)}
            </div>
          </div>
        </Rise>
      </div>
    </Panel>
  );
}

/* ---------- 6. statement + demo form ---------- */
export function V3Statement() {
  return (
    <Panel tone="dark" id="demo" className="px-5 pt-20 pb-24 md:px-10 md:pt-24 md:pb-32" label={copy.demo.title}>
      <h2 className="v3-display text-[clamp(44px,9vw,150px)] text-[var(--v3-brand)]">
        <span className="block">{v.statementA}</span>
        <span className="flex flex-wrap items-center gap-x-[0.25em]"><Tile icon="mark" className="size-[0.8em] !rounded-[22%] !bg-[var(--v3-card)] !text-[var(--v3-brand)]" />{v.statementB}</span>
        <span className="block">{v.statementC}</span>
      </h2>
      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <p className="max-w-[30em] text-[16px] leading-[1.75] text-[var(--muted)]">{copy.demo.body}</p>
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[var(--v3-card)]"><DemoForm /></div>
      </div>
    </Panel>
  );
}

/* ---------- 7. four tall columns that slide sideways as you scroll ---------- */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setW(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return w;
}

const COL_BG = "#f7f8fd";   // section
const CARD_BG = "#eceef7";  // cards on it
// column widths on wide screens: [share of the viewport width, minimum px]; STAGGER: how far apart they pile up
const COL_W: [number, number][] = [[0.3, 440], [0.4, 560], [0.56, 860], [0.42, 640]];
const STAGGER = 52;
/* Column geometry for a viewport width: widths, resting lefts, and the total sideways travel. */
function colGeom(vw: number) {
  const widths = COL_W.map(([f, min]) => Math.max(min, f * vw));
  const lefts = widths.map((_, i) => 40 + widths.slice(0, i).reduce((a, b) => a + b, 0));
  const last = widths.length - 1;
  return { widths, lefts, smax: Math.max(0, lefts[last] + widths[last] - vw) };
}
// scroll progress t maps to sideways shift: nothing for the first 6%, all of it by 94%
const T0 = 0.06, TS = 0.88;

/* One tall column: big uppercase title, intro, content, optional footnote.
   Wide screens: placed absolutely and moved by V3Columns (each one slides over the one before). */
function Column({ id, title, intro, foot, width, children, innerRef, z }:
  { id?: string; title: string; intro?: string; foot?: React.ReactNode; width: string; children: React.ReactNode; innerRef?: (el: HTMLDivElement | null) => void; z: number }) {
  return (
    <div id={id} ref={innerRef} style={{ zIndex: z, background: COL_BG }}
      className={`flex shrink-0 flex-col gap-6 border-[var(--v3-on-paper)]/10 px-5 py-12 max-lg:border-t lg:absolute lg:inset-y-0 lg:left-0 lg:gap-5 lg:border-l lg:px-10 lg:py-7 lg:shadow-[-30px_0_40px_-30px_rgba(14,16,48,.22)] lg:will-change-transform ${width}`}>
      <h3 className="text-[clamp(26px,2.3vw,34px)] leading-none font-bold uppercase">{title}</h3>
      {intro && <p className="max-w-[46em] text-[15px] leading-[1.6] text-[var(--v3-on-paper)]">{intro}</p>}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {foot && <div className="text-[14px] leading-[1.6] text-[var(--v3-on-paper)]">{foot}</div>}
    </div>
  );
}

/* Card with a big square image tile, a title, a divider and muted text. */
function TileCard({ icon, title, body, dark }: { icon: IconName; title: string; body: string; dark: boolean }) {
  return (
    <div className="flex items-stretch gap-5 rounded-[22px] p-4" style={{ background: CARD_BG }}>
      <span className={`grid size-[clamp(72px,5.4vw,88px)] shrink-0 place-items-center rounded-[14px] ${dark ? "bg-[var(--v3-on-paper)] text-[var(--v3-brand-hi)]" : "border border-[var(--v3-on-paper)]/12 bg-white/55 text-[var(--v3-on-paper)]"}`}>
        <Icon name={icon} size={34} strokeWidth={1.6} />
      </span>
      <span className="flex min-w-0 flex-col justify-center">
        <span className="border-b border-[var(--v3-on-paper)]/10 pb-3 text-[clamp(22px,2vw,30px)] leading-tight font-medium tracking-[-0.01em]">{title}</span>
        <span className="pt-3 text-[14px] leading-[1.5] text-[var(--v3-muted-paper)]">{body}</span>
      </span>
    </div>
  );
}

/* Stat card: big value, divider, muted label. The first one is dark with the highlight colour. */
function StatCard({ n, l, dark, cta }: { n: string; l: string; dark?: boolean; cta?: React.ReactNode }) {
  return (
    <div className={`flex min-h-[150px] flex-col rounded-[22px] ${dark ? "bg-[var(--v3-ink)] text-white" : ""}`} style={dark ? undefined : { background: CARD_BG }}>
      <span className={`px-6 pt-6 pb-4 text-[clamp(24px,2.1vw,32px)] leading-none font-semibold tracking-[-0.02em] ${dark ? "text-[var(--v3-brand)]" : ""}`}>{n}</span>
      <span className={`mx-0 border-t ${dark ? "border-white/12" : "border-[var(--v3-on-paper)]/10"}`} />
      <span className="flex flex-1 items-start justify-between gap-4 px-6 pt-4 pb-5">
        <span className={`text-[14px] leading-[1.5] ${dark ? "text-white/65" : "text-[var(--v3-muted-paper)]"}`}>{l}</span>
        {cta}
      </span>
    </div>
  );
}

export function V3Columns() {
  const ref = useRef<HTMLElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);
  const wide = useWide();
  const reduce = useReduced();
  const pin = wide && !reduce;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Columns start side by side and slide left as you scroll. Each one stops a little after the one
  // before it (STAGGER apart) and the next slides over it, so they pile up like cards. Styles are
  // written straight to the elements: no React re-render on scroll.
  const layout = (t: number) => {
    if (!pin) return;
    const { widths, lefts, smax } = colGeom(window.innerWidth);
    const sh = smax * Math.min(1, Math.max(0, (t - T0) / TS));
    cols.current.forEach((el, i) => {
      if (!el) return;
      el.style.width = `${widths[i] + 1}px`;
      el.style.transform = `translate3d(${Math.max(i * STAGGER, lefts[i] - sh)}px,0,0)`;
    });
  };
  useMotionValueEvent(p, "change", layout);
  useEffect(() => {
    if (!pin) {
      cols.current.forEach((el) => { if (el) { el.style.transform = ""; el.style.width = ""; } });
      return;
    }
    layout(p.get());
    const on = () => layout(p.get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);
  // In-page links to a column (#compare): V3Anchors asks the section for the scroll position where
  // that column has slid in and come to rest at the left of the pile, fully in view.
  useEffect(() => {
    const sec = ref.current as (HTMLElement & { anchorY?: (el: HTMLElement, top: number) => number | null }) | null;
    if (!sec) return;
    sec.anchorY = (el, top) => {
      const i = cols.current.indexOf(el as HTMLDivElement);
      if (!pin || i < 0) return null;
      const { lefts, smax } = colGeom(window.innerWidth);
      const sh = Math.min(smax, Math.max(0, lefts[i] - i * STAGGER));
      const t = smax ? T0 + TS * (sh / smax) : 0;
      return top + t * (sec.offsetHeight - window.innerHeight);
    };
    return () => { delete sec.anchorY; };
  }, [pin]);
  const set = (i: number) => (el: HTMLDivElement | null) => { cols.current[i] = el; };
  const c = v.cols;
  const lim = copy.limits;
  const rows = copy.compare.rows;

  return (
    <section ref={ref} id="locks" aria-label={c.placesTitle} className={`v3-panel relative -mt-11 text-[var(--v3-on-paper)] max-md:-mt-6 ${pin ? "h-[400svh]" : ""}`} style={{ background: COL_BG }}>
      <div className={pin ? "sticky top-0 h-svh overflow-hidden pt-[88px] pb-6" : "pt-10"}>
        <div className={pin ? "relative h-full overflow-hidden border-y border-[var(--v3-on-paper)]/10" : "flex flex-col"}>

          {/* 1. text column, like their "Purchase" */}
          <Column title={c.limitsTitle} intro={c.limitsIntro} width="lg:w-[440px]" innerRef={set(0)} z={1}>
            <div className="flex flex-col gap-6">
              {[{ t: lim.protects, ok: true }, { t: lim.doesnt, ok: false }].map(({ t, ok }) => (
                <div key={t.title} className="flex flex-col gap-3">
                  <p className="text-[15px] font-bold uppercase">{t.title}</p>
                  <ul className="flex flex-col gap-2.5">
                    {t.items.map((it, i) => (
                      <li key={it} className="flex gap-3 text-[13.5px] leading-[1.55] text-[var(--v3-muted-paper)]">
                        <Icon name={PROTECT_ICONS[ok ? i : i + 3]} size={16} className={`mt-0.5 shrink-0 ${ok ? "text-[var(--v3-brand)]" : "text-[var(--v3-muted-paper)]"}`} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Column>

          {/* 2. tile cards, like their "Token utility" */}
          <Column id="places" title={c.placesTitle} intro={c.placesIntro} width="lg:w-[560px]" innerRef={set(1)} z={2}>
            <div className="flex flex-col gap-3">
              {c.places.map((pl, i) => (
                <TileCard key={pl.title} icon={pl.icon as IconName} dark={i % 2 === 1} title={pl.title}
                  body={i < 3 ? `${pl.count}: ${copy.locks.groups[i].items.map((it) => it.title).join(" · ")}` : pl.count} />
              ))}
            </div>
          </Column>

          {/* 3. stat grid, like their "Visioners round" */}
          <Column id="compare" title={c.compareTitle} intro={c.compareIntro} width="lg:w-[860px]" foot={<>{c.compareFoot}</>} innerRef={set(2)} z={3}>
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard dark n={rows[0][2]} l={`${rows[0][0]} ${c.others}: ${rows[0][1]}.`}
                cta={<a href="#demo" className="v3-pill v3-pill-brand !min-h-11 shrink-0 !px-5">{c.demoCta2}</a>} />
              {rows.slice(1).map(([q, other, ours]) => <StatCard key={q} n={ours} l={`${q} ${c.others}: ${other}.`} />)}
              <StatCard n={c.sixth.n} l={c.sixth.l} />
            </div>
          </Column>

          {/* 4. apply card, like their "Whitelist" */}
          <Column title={c.demoTitle} intro={c.demoIntro} width="lg:w-[640px]" innerRef={set(3)} z={4}>
            <div className="flex flex-1 flex-col overflow-hidden rounded-[26px] bg-[var(--v3-ink)] p-7 text-white">
              <p className="text-[clamp(26px,2.2vw,32px)] leading-none font-bold uppercase">{c.cardTitle}</p>
              <div className="mt-5 grid grid-cols-3 gap-3" aria-hidden="true">
                {copy.v3.demo.steps.map((s, i) => <span key={s} className={`h-[3px] rounded-full ${i === 0 ? "bg-white" : "bg-white/15"}`} />)}
              </div>
              <p className="mt-6 text-[15px] font-medium text-white/85">{c.cardBody}</p>
              <a href="#demo" className="v3-pill v3-pill-brand mt-8 !min-h-14 w-full text-[15px]">{c.cardCta}</a>
              <div className="relative mt-6 grid min-h-[200px] flex-1 place-items-center overflow-hidden rounded-[20px] bg-white/[0.06]">
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(50%_60%_at_60%_70%,color-mix(in_oklab,var(--v3-brand)_30%,transparent),transparent_70%)]" />
                <Mark3D className="relative w-[22%] min-w-[70px]" />
              </div>
            </div>
          </Column>
        </div>
      </div>
    </section>
  );
}

/* ---------- 8. timeline: the film, chapter by chapter ---------- */
export function V3Timeline() {
  const film = useFilm();
  const chapters = copy.film.chapters.slice(0, v.timeline.bodies.length);
  return (
    <Panel tone="paper2" id="film" className="px-5 pt-16 pb-24 md:px-10 md:pt-20" label={v.timeline.label}>
      <p className="text-[13px] text-[var(--v3-muted-paper)]">{v.timeline.label}</p>
      <div className="v3-acc mt-6">
        {chapters.map((c, i) => (
          <details key={c.time} name="v3-film" open={i === 0} className="border-b border-[var(--v3-on-paper)]/10">
            <summary className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,0.6fr)_minmax(0,1.3fr)_auto] md:py-7">
              <span className="v3-display text-[clamp(36px,5vw,76px)]">{c.time}</span>
              <span className="v3-display hidden text-[clamp(36px,5vw,76px)] text-[var(--v3-on-paper)]/12 md:block">{pad(i + 1)}</span>
              <span className="hidden text-[clamp(16px,1.4vw,20px)] font-bold uppercase md:block">{c.label}</span>
              <span className="v3-plus grid size-9 place-items-center rounded-full border border-[var(--v3-on-paper)]/15 transition-transform duration-300"><Icon name="plus" size={16} /></span>
            </summary>
            <div className="grid gap-6 pb-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_auto] md:pb-10">
              <span className="hidden md:block" />
              <div className="flex flex-col gap-5">
                <p className="text-[15px] font-bold uppercase md:hidden">{c.label}</p>
                <p className="text-[15px] leading-[1.7] text-[var(--v3-muted-paper)]">{v.timeline.bodies[i]}</p>
                <button type="button" onClick={() => film(c.t)} className="v3-pill v3-pill-dark self-start">
                  <Icon name="play" size={14} />{v.timeline.play} {c.time}
                </button>
              </div>
              <button type="button" onClick={() => film(c.t)} aria-label={`${v.timeline.play} ${c.time}`} className="relative hidden h-[120px] w-[200px] overflow-hidden rounded-[20px] bg-[var(--v3-brand)] p-2 md:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/video/poster.jpg" alt="" className="size-full rounded-[14px] object-cover" />
              </button>
            </div>
          </details>
        ))}
      </div>
    </Panel>
  );
}

/* ---------- 9. FAQ ---------- */
export function V3Faq() {
  const q = copy.faq;
  return (
    <Panel tone="dark" id="faq" className="px-5 pt-20 pb-24 md:px-10 md:pt-24 md:pb-28" label={q.title}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col gap-8">
          <h2 className="v3-display text-[clamp(90px,15vw,220px)]">{v.faq.title}</h2>
          <div className="flex flex-col gap-5 rounded-[28px] bg-[var(--v3-card)] p-6 lg:max-w-[420px]">
            <p className="text-[14px] font-semibold">{v.faq.card}</p>
            <a href="#demo" className="v3-pill v3-pill-brand">{v.faq.cta}</a>
          </div>
        </div>
        <div className="v3-acc">
          {q.items.map((it) => (
            <details key={it.q} name="v3-faq" className="border-b border-white/10">
              <summary className="flex items-center justify-between gap-6 py-5 text-[clamp(16px,1.5vw,20px)] font-bold uppercase">
                {it.q}<span className="v3-plus grid size-8 shrink-0 place-items-center transition-transform duration-300"><Icon name="plus" size={18} /></span>
              </summary>
              <p className="max-w-[44em] pb-6 text-[15px] leading-[1.7] text-[var(--muted)]">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 10. footer ---------- */
export function V3Footer({ base = "" }: { base?: string }) {
  return (
    <footer className="v3-panel relative -mt-11 bg-[var(--v3-ink)] px-5 pt-12 pb-8 max-md:-mt-6 md:px-10">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: E }}
        style={{ ["--text" as string]: "var(--v3-brand)", ["--accent" as string]: "var(--v3-brand-hi)" }}>
        <EncipherLockup className="block h-auto w-full" />
      </motion.div>
      <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 lg:grid-cols-2">
        <div className="flex flex-wrap content-start items-start gap-2">
          {[...v.nav, { href: "#demo", label: copy.nav.cta }].map((l) => <a key={l.href} href={base + l.href} className="rounded-full bg-[var(--v3-card)] px-5 py-3 text-[13px] font-semibold transition-colors hover:bg-[var(--v3-card-2)]">{l.label}</a>)}
        </div>
        <div className="flex flex-col gap-4 rounded-[28px] bg-[var(--v3-dark)] p-6">
          <p className="text-[14px] font-semibold">{v.footer.tagline}</p>
          <div className="flex flex-wrap gap-2">
            {copy.footer.links.map((l) => <a key={l.href} href={l.href} className="rounded-full bg-[var(--v3-card)] px-5 py-2.5 text-[13px] transition-colors hover:bg-[var(--v3-card-2)]">{l.label}</a>)}
          </div>
        </div>
      </div>
      <address id="contact" className="mt-6 grid gap-3 not-italic md:grid-cols-3">
        {copy.footer.reach.map((r) => {
          const body = (
            <>
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-white/12 bg-white/[0.04] text-[var(--v3-brand-hi)]">
                <Icon name={r.icon as IconName} size={20} strokeWidth={1.6} />
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-[12px] text-[var(--faint)]">{r.label}</span>
                <span className="text-[14px] leading-[1.5] font-semibold break-words">{r.value}</span>
              </span>
            </>
          );
          const cls = "flex items-start gap-4 rounded-[22px] bg-[var(--v3-card)] p-5";
          return r.href
            ? <a key={r.label} href={r.href} className={`${cls} transition-colors hover:bg-[var(--v3-card-2)]`}>{body}</a>
            : <div key={r.label} className={cls}>{body}</div>;
        })}
      </address>
      <div className="mt-8 flex flex-col justify-between gap-2 text-[12px] text-[var(--faint)] md:flex-row">
        <span>{copy.footer.copyright}</span><span>{copy.footer.partner}</span>
      </div>
    </footer>
  );
}
