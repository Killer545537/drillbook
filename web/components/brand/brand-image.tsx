// The logo mark as plain SVG elements for next/og's ImageResponse, which can't load CSS variables or app fonts.
// Same shapes and colours as app/icon.svg (the design system's drillbook-mark.svg).
export const BRAND = { ink: "#0e1726", paper: "#f2f4f7", surface: "#ffffff", accent: "#c2410c", onInkMuted: "#c9d1de" };

/** `square` drops the rounded tile margin, for icons that the platform masks itself (Apple touch icons). */
export function MarkSvg({
  size,
  onDark = false,
  square = false,
}: {
  size: number;
  onDark?: boolean;
  square?: boolean;
}) {
  const tile = onDark ? BRAND.surface : BRAND.ink;
  const ring = onDark ? BRAND.ink : BRAND.paper;
  return (
    <svg width={size} height={size} viewBox={square ? "1 1 28 28" : "0 0 30 30"}>
      <rect x="1" y="1" width="28" height="28" rx={square ? 0 : 8} fill={tile} />
      <circle cx="10" cy="10" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
      <circle cx="20" cy="10" r="3.2" fill={BRAND.accent} />
      <circle cx="10" cy="20" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
    </svg>
  );
}
