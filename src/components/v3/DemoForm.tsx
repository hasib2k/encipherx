"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import copy from "@/content/en.json";
import { Icon } from "../ui";
import { E, pad } from "./parts";

const d = copy.demo;
const v = copy.v3.demo;

/* Three-step demo request: what to see, your organisation, contact. Posts to NEXT_PUBLIC_DEMO_ENDPOINT when set. */
const input = "h-12 w-full rounded-[14px] border border-line-strong bg-transparent px-3.5 text-[15px] text-text outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_3px_var(--tint)] aria-[invalid=true]:border-danger";
type Errors = Partial<Record<"name" | "org" | "email" | "consent" | "network", string>>;

function Field({ label, name, optional, error, children }: { label: string; name: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px]" htmlFor={`v2-${name}`}>
      <span>{label}{optional && <span className="text-muted"> ({d.fields.optional})</span>}</span>
      {children}
      {error && <span id={`v2-${name}-err`} className="text-[12px] text-danger">{error}</span>}
    </label>
  );
}

/* Three-step enquiry, same validation and endpoint as the main demo form. */
export function DemoForm() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [vals, setVals] = useState<Record<string, string>>({ country: d.countries[0] });
  // an email typed elsewhere on the page (v3 email fields) pre-fills step 3
  useEffect(() => {
    const on = (e: Event) => setVals((o) => ({ ...o, email: String((e as CustomEvent).detail || "") }));
    window.addEventListener("v3-demo-email", on);
    return () => window.removeEventListener("v3-demo-email", on);
  }, []);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setVals((o) => ({ ...o, [k]: e.target.value }));
  const toggle = (o: string) => setPicked((p) => (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]));

  const next = () => {
    if (step === 1) {
      const err: Errors = {};
      if (!vals.name?.trim()) err.name = d.errors.name;
      if (!vals.org?.trim()) err.org = d.errors.org;
      setErrors(err);
      if (Object.keys(err).length) return;
    }
    setStep((s) => s + 1);
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 2) { next(); return; }
    const fd = new FormData(e.currentTarget);
    const err: Errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email || "")) err.email = d.errors.email;
    if (!fd.get("consent")) err.consent = d.errors.consent;
    setErrors(err);
    if (Object.keys(err).length) return;
    if (fd.get("website")) return; // honeypot
    setState("sending");
    const endpoint = process.env.NEXT_PUBLIC_DEMO_ENDPOINT;
    try {
      const body = { ...vals, interest: picked.join(", ") };
      if (endpoint) {
        const res = await fetch(endpoint, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } });
        if (!res.ok) throw new Error();
      } else {
        await new Promise((r) => setTimeout(r, 1200)); // preview build: no endpoint yet
      }
      setState("sent");
    } catch {
      setErrors({ network: d.errors.network });
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: E }} className="flex min-h-[420px] flex-col items-start justify-center gap-4 p-6 lg:p-8">
        <span className="grid size-12 place-items-center rounded-full bg-brand text-brand-on"><Icon name="check" size={22} /></span>
        <p className="text-[26px] font-semibold tracking-[-0.02em]">{d.successTitle}</p>
        <p className="text-muted">{d.successBody}</p>
        <button type="button" onClick={() => { setState("idle"); setStep(0); setPicked([]); }} className="mt-2 text-[14px] font-semibold text-[var(--v3-brand-hi)] underline-offset-4 hover:underline">{d.again}</button>
      </motion.div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="relative flex flex-col">
      {/* Phones: every step shows its number, only the current one its label, so nothing wraps.
          From sm: three equal tabs with full labels. */}
      <ol className="flex border-b border-line sm:grid sm:grid-cols-3">
        {v.steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}
            className={`relative whitespace-nowrap px-5 py-4 text-[13px] sm:px-6 sm:text-[12px] ${i === step ? "flex-1" : ""} ${i <= step ? "text-text" : "text-muted"}`}>
            {i === step && <motion.span layoutId="demo-step" className="absolute inset-x-0 bottom-[-1px] h-px bg-accent" />}
            <span className="text-accent">{pad(i + 1)}</span><span className={i === step ? "" : "max-sm:sr-only"}> {s}</span>
          </li>
        ))}
      </ol>
      <div className="p-6 lg:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35, ease: E }} className="flex flex-col gap-5">
            {step === 0 && (
              <>
                <p className="text-[24px] font-semibold tracking-[-0.02em]">{v.q1}</p>
                <p className="-mt-3 text-[13px] text-muted">{v.q1Hint}</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {v.options.map((o) => {
                    const on = picked.includes(o);
                    return (
                      <button key={o} type="button" aria-pressed={on} onClick={() => toggle(o)}
                        className={`flex min-h-12 items-center justify-between gap-3 rounded-[14px] border px-4 py-3 text-left text-[13px] transition-colors ${on ? "border-brand bg-[rgba(255,255,255,0.06)] text-text" : "border-line-strong hover:border-accent"}`}>
                        {o}{on && <Icon name="check" size={14} className="text-accent" />}
                      </button>
                    );
                  })}
                </div>
                <div className="border-t border-line pt-4">
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.13em] text-muted">{v.selected}</p>
                  <p className="text-[13px] text-muted">{picked.length ? picked.join(" · ") : v.none}</p>
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <p className="text-[24px] font-semibold tracking-[-0.02em]">{v.q2}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={d.fields.name} name="name" error={errors.name}><input id="demo-name" autoComplete="name" value={vals.name || ""} onChange={set("name")} className={input} aria-invalid={!!errors.name} aria-describedby={errors.name ? "demo-name-err" : undefined} /></Field>
                  <Field label={d.fields.org} name="org" error={errors.org}><input id="demo-org" autoComplete="organization" value={vals.org || ""} onChange={set("org")} className={input} aria-invalid={!!errors.org} aria-describedby={errors.org ? "demo-org-err" : undefined} /></Field>
                  <Field label={d.fields.role} name="role" optional><input id="demo-role" autoComplete="organization-title" value={vals.role || ""} onChange={set("role")} className={input} /></Field>
                  <Field label={d.fields.country} name="country">
                    <select id="demo-country" value={vals.country} onChange={set("country")} className={`${input} bg-[var(--v3-card)]`}>{d.countries.map((c) => <option key={c}>{c}</option>)}</select>
                  </Field>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <p className="text-[24px] font-semibold tracking-[-0.02em]">{v.q3}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={d.fields.email} name="email" error={errors.email}><input id="demo-email" type="email" autoComplete="email" value={vals.email || ""} onChange={set("email")} className={input} aria-invalid={!!errors.email} aria-describedby={errors.email ? "demo-email-err" : undefined} /></Field>
                  <Field label={d.fields.contact} name="contact" optional><input id="demo-contact" value={vals.contact || ""} onChange={set("contact")} className={input} /></Field>
                  <div className="sm:col-span-2"><Field label={d.fields.dates} name="dates" optional><input id="demo-dates" placeholder={d.fields.datesHint} value={vals.dates || ""} onChange={set("dates")} className={`${input} placeholder:text-faint`} /></Field></div>
                </div>
                <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <div>
                  <label className="flex items-start gap-3 text-[13px] leading-snug text-muted">
                    <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-[var(--brand)]" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "demo-consent-err" : undefined} />
                    <span>{d.fields.consent} <a href="/privacy/" className="text-accent underline underline-offset-2">{d.fields.privacy}</a>.</span>
                  </label>
                  {errors.consent && <p id="demo-consent-err" className="mt-1.5 text-[12px] text-danger">{errors.consent}</p>}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? <button type="button" onClick={() => setStep((s) => s - 1)} className="text-[13px] text-muted hover:text-text">← {v.back}</button> : <span />}
          <div className="flex items-center gap-4">
            {errors.network && <p role="alert" className="text-[13px] text-danger">{errors.network}</p>}
            <button type="submit" disabled={state === "sending"} className="v3-pill v3-pill-brand min-w-[150px]">
              {state === "sending" ? (<><span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />{d.sending}</>) : step < 2 ? <>{v.next}<Icon name="arrow" size={14} /></> : d.submit}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

