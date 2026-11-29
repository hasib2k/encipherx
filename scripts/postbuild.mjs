// Runs after `next build` (static export in ./out).
// 1. Hashes every inline <script> so the Content-Security-Policy can allow them
//    without 'unsafe-inline' (plan §7.3), and writes ./out/_headers
//    (Netlify / Cloudflare Pages format). For Nginx or Caddy, copy the same values.
// 2. With PREVIEW=1, rewrites absolute asset paths to relative ones so the export
//    works from a sub-folder (used for the claude.ai preview link).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
const PREVIEW = process.env.PREVIEW === "1";

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(OUT);
const html = files.filter((f) => f.endsWith(".html"));
const sha = (s) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;
const inlineScripts = (src) => [...src.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter(Boolean);

const siteHashes = new Set();
const appHashes = new Set();
for (const f of html) {
  const src = readFileSync(f, "utf8");
  const set = f.includes(`${sep}app${sep}`) ? appHashes : siteHashes;
  inlineScripts(src).forEach((s) => set.add(sha(s)));
}

const common = [
  "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload",
  "Referrer-Policy: no-referrer",
  "Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "X-Content-Type-Options: nosniff",
  "Cross-Origin-Opener-Policy: same-origin",
  "Cross-Origin-Resource-Policy: same-origin",
];
const siteCsp = [
  "default-src 'self'",
  `script-src 'self' ${[...siteHashes].join(" ")}`,
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'", // motion writes inline style attributes; no <style> injection allowed
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const appCsp = [
  "default-src 'self'",
  `script-src 'self' ${[...appHashes].join(" ")}`,
  "style-src 'self' 'unsafe-inline'", // the app prototype is one self-contained file
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "object-src 'none'",
].join("; ");

const headers = [
  "/*",
  ...common.map((h) => `  ${h}`),
  `  Content-Security-Policy: ${siteCsp}`,
  "",
  "/app/*",
  `  ! Content-Security-Policy`,
  `  Content-Security-Policy: ${appCsp}`,
  "",
].join("\n");
writeFileSync(join(OUT, "_headers"), headers);
console.log(`postbuild: _headers written (${siteHashes.size} site + ${appHashes.size} app script hashes)`);

if (PREVIEW) {
  const ROOTS = ["_next", "brand", "video", "app", "shots", "favicon.svg", "apple-touch-icon.png", "privacy", "security", "legal"];
  const re = new RegExp(`(["'(=\\x60])/(${ROOTS.map((r) => r.replace(".", "\\.")).join("|")})`, "g");
  for (const f of files) {
    if (!/\.(html|css|js|txt)$/.test(f) || f.includes(`${sep}app${sep}`)) continue;
    const depth = relative(OUT, f).split(sep).length - 1;
    const up = depth === 0 ? "./" : "../".repeat(depth);
    // JS chunks resolve URLs against the document, not the script, so they always use the page-relative form.
    const prefix = f.endsWith(".js") ? "./" : up;
    const src = readFileSync(f, "utf8");
    const out = src.replace(re, (_, q, r) => `${q}${prefix}${r}`);
    if (out !== src) writeFileSync(f, out);
  }
  console.log("postbuild: preview paths made relative");
}
