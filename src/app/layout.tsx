import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import copy from "@/content/en.json";
import { THEME_INIT } from "@/lib/theme-init";
import { Providers } from "@/components/Providers";
import { Loader } from "@/components/Loader";

const figtree = localFont({
  src: "../fonts/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
});
const figtreeExt = localFont({
  src: "../fonts/figtree-latin-ext-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-figtree-ext",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: { title: copy.meta.ogTitle, description: copy.meta.description, type: "website" },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c12" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${figtree.variable} ${figtreeExt.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>
        <Providers><Loader />{children}</Providers>
      </body>
    </html>
  );
}
