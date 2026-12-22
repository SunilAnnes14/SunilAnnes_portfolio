import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, IBM_Plex_Mono, Special_Elite, VT323 } from "next/font/google";
import { profile } from "@/content/portfolio";
import "./globals.css";

const mono = IBM_Plex_Mono({
  variable: "--font-mono-ui",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const display = Special_Elite({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: "400",
});

/** Portfolio typefaces. The game keeps the mono, typewriter and terminal faces above. */
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vt = VT323({
  variable: "--font-vt",
  subsets: ["latin"],
  weight: "400",
});

/** Absolute base for share-image URLs: set NEXT_PUBLIC_SITE_URL, or let Vercel provide its production URL. */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name} | ${profile.role}`,
  description: `${profile.headline} Portfolio of ${profile.name}: projects, skills and how to get in touch.`,
  openGraph: { type: "website", siteName: profile.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#060708",
};

const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme class is set before hydration by the script below, so React shouldn't warn about it.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${mono.variable} ${display.variable} ${vt.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta charSet="utf-8" />
        {/* Applies a saved dark mode before the first paint, so the page never flashes light. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[#060708] font-mono text-stone-200">{children}</body>
    </html>
  );
}
