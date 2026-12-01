import type { MetadataRoute } from "next";

import { BRAND } from "@/components/brand/brand-image.tsx";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Drillbook",
    short_name: "Drillbook",
    description: "Practise NPTEL assignments week by week, with answers and worked explanations.",
    start_url: "/courses",
    display: "standalone",
    background_color: BRAND.paper,
    theme_color: BRAND.paper,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
