import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Next,
  Noto_Sans,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Sans_Kannada,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
} from "next/font/google";
import "./globals.css";
import { AppEffects } from "@/components/AppShell";

// Noto Sans for all 8 scripts (PRD §10). Indic faces are not preloaded; they load on first use.
const latin = Noto_Sans({ variable: "--f-latin", subsets: ["latin"], weight: "variable" });
const deva = Noto_Sans_Devanagari({ variable: "--f-deva", subsets: ["devanagari"], preload: false });
const beng = Noto_Sans_Bengali({ variable: "--f-beng", subsets: ["bengali"], preload: false });
const guj = Noto_Sans_Gujarati({ variable: "--f-guj", subsets: ["gujarati"], preload: false });
const taml = Noto_Sans_Tamil({ variable: "--f-taml", subsets: ["tamil"], preload: false });
const telu = Noto_Sans_Telugu({ variable: "--f-telu", subsets: ["telugu"], preload: false });
// Designed by the Braille Institute for low-vision readers; offered as "Easy-to-read font".
const atkinson = Atkinson_Hyperlegible_Next({ variable: "--f-readable", subsets: ["latin"], preload: false });
const knda = Noto_Sans_Kannada({ variable: "--f-knda", subsets: ["kannada"], preload: false });

export const metadata: Metadata = {
  title: { default: "Sahaz · Voice-first accessibility companion", template: "%s · Sahaz" },
  description:
    "Book an accessible cab, a step-free pickup and hospital assistance with one request, by voice, text or symbols, in 8 Indian languages. Prototype: every booking is simulated.",
  applicationName: "Sahaz",
  appleWebApp: { capable: true, title: "Sahaz", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E4F4A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [latin, deva, beng, guj, taml, telu, knda, atkinson].map((f) => f.variable).join(" ");
  return (
    <html lang="en-IN" className={`${fonts} h-full antialiased`}>
      <body className="min-h-full bg-paper text-ink">
        {/* First focusable element on every page (WCAG 2.4.1 Bypass Blocks). */}
        <a
          href="#main"
          className="sr-only z-[100] rounded-xl bg-brand px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to main content
        </a>
        <AppEffects />
        {children}
      </body>
    </html>
  );
}
