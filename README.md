# Encipher X website

Landing page for Encipher X, built with Next.js 16 (App Router, static export), Tailwind CSS 4, Motion and Lenis.
The page is a stack of rounded panels that slide over each other as you scroll, in Encipher's navy and periwinkle.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npx serve out      # check the export locally
```

Optional: `NEXT_PUBLIC_DEMO_ENDPOINT=https://…/demo-request npm run build` wires the demo form to a real endpoint.
Without it, the form validates and shows the success state (preview behaviour).

## Deploy on Vercel

Import the repository; Vercel detects Next.js and serves the static export. No settings are needed.
Add `NEXT_PUBLIC_DEMO_ENDPOINT` under Project → Settings → Environment Variables when the form endpoint exists.

## Where things live

| Path | What |
|---|---|
| `src/app/page.tsx` | The homepage, section by section. |
| `src/app/{privacy,security,legal}` , `not-found.tsx` | Text pages, framed by `src/components/pages/Simple.tsx`. |
| `src/content/en.json` | **All copy.** Edit wording here, not in components. Layout-specific text is under `v3`. |
| `src/components/v3/V3Top.tsx` | Navigation and the hero (scroll-driven headline, live phone, chapter flows). |
| `src/components/v3/V3Sections.tsx` | Every section after the hero, plus the footer. |
| `src/components/v3/parts.tsx` | Shared pieces: sticky `Panel`, tiles, marquee, film dialog, reveal helpers. |
| `src/components/v3/DemoForm.tsx` | Three-step demo request form. |
| `src/components/v3/Lockup.tsx` | Vector Encipher lockup used in the footer. |
| `src/components/v3/V3Anchors.tsx` | In-page links that land correctly despite the stacked panels. |
| `src/components/LivePhone.tsx` | Embeds the real app prototype and drives it (`screen`, `flow`, `theme`) via `postMessage`. |
| `public/app/index.html` | The app prototype, with an embed mode and a message bridge at the end of its script. |
| `public/video/` | Self-hosted film (720p) and poster. |
| `src/app/globals.css` | Design tokens and the `v3-*` component classes. |

## Motion

Animations are **on by default for every visitor**, whatever the operating system's reduced-motion setting.
The pause button in the navigation turns them off; that choice is remembered in the visitor's browser (`localStorage` key `enc-motion`).
Logic: `src/lib/theme-init.ts` (set before first paint) and `src/components/Providers.tsx` (Lenis smooth scroll, Motion config).

## Security headers

`npm run build` also writes `out/_headers` (CSP with hashes for inline scripts) for Netlify and Cloudflare Pages.
Vercel does not read that file; copy the headers into a `vercel.json` if you need them there.
