import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";

import { BRAND } from "@/components/brand/brand-image.tsx";
import { Providers } from "@/components/layout/providers.tsx";
import { env } from "@/env.ts";

import "./globals.css";

import { openGraph } from "@/lib/og.ts";

// The design system's three families, self-hosted by next/font. tokens.css builds --font-sans,
// --font-display and --font-mono from these variables.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

// Absolute URLs for share images: SITE_URL when set, else Vercel's production domain, else local dev.
const production = env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = env.SITE_URL ?? (production === undefined ? "http://localhost:3000" : `https://${production}`);

const TITLE = "Drillbook: practise your NPTEL assignments";
const DESCRIPTION =
  "Every NPTEL assignment question with its answer and a worked explanation, sorted by course and week for practice. An independent study site, not affiliated with NPTEL.";

// Icons, the share image and the web manifest come from the file conventions in this folder:
// icon.svg, apple-icon.tsx, opengraph-image.tsx and manifest.ts.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: TITLE, template: "%s · Drillbook" },
  description: DESCRIPTION,
  applicationName: "Drillbook",
  keywords: ["NPTEL", "NPTEL assignments", "NPTEL solutions", "practice questions", "mock test", "SWAYAM"],
  openGraph: openGraph(TITLE, DESCRIPTION),
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: BRAND.paper, colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${bricolage.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
