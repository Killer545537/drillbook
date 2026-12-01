import { ImageResponse } from "next/og";

import { MarkSvg } from "@/components/brand/brand-image.tsx";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS rounds the corners itself, so the tile is drawn square and edge to edge.
export default function AppleIcon() {
  return new ImageResponse(<MarkSvg size={180} square />, size);
}
