import type { Metadata } from "next";

// A page that sets `openGraph` replaces the inherited object whole (Next merges metadata shallowly), which drops
// the share image from app/opengraph-image.tsx. Build every page's openGraph here so the image always comes along.
const IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Drillbook: every NPTEL assignment, solved and sorted into a practice deck.",
};

export const openGraph = (title: string, description: string): Metadata["openGraph"] => ({
  type: "website",
  siteName: "Drillbook",
  locale: "en_IN",
  title,
  description,
  images: [IMAGE],
});
