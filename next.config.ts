import type { NextConfig } from "next";

// Static export: the site is plain HTML/CSS/JS that any static host can serve.
// PREVIEW=1 (see scripts/postbuild.mjs) rewrites asset paths so the export can be opened from a sub-folder.

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  poweredByHeader: false,
};

export default nextConfig;
