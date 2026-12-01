import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { BRAND, MarkSvg } from "@/components/brand/brand-image.tsx";

export const alt = "Drillbook: every NPTEL assignment, solved and sorted into a practice deck.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Answer-sheet bubbles in the corner, as on the landing page's closing band: c = accent, f = filled, . = empty.
const BUBBLES = "..c...f..f.".split("").map((c, id) => ({ id, c }));

// Static instances (next/og can't read variable fonts): Bricolage 800 for display text, Geist 400 for the rest.
// Licences: assets/fonts/OFL-*.txt.
const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));
const [display, sans] = await Promise.all([
  fontFile("BricolageGrotesque-ExtraBold.ttf"),
  fontFile("Geist-Regular.ttf"),
]);
const DISPLAY = "Bricolage Grotesque";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: BRAND.ink,
        color: BRAND.surface,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <MarkSvg size={72} onDark />
        <span style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em" }}>Drillbook</span>
      </div>
      <div
        style={{
          display: "flex",
          fontFamily: DISPLAY,
          fontSize: 76,
          fontWeight: 800,
          lineHeight: 1.02,
          letterSpacing: "-0.035em",
          maxWidth: 960,
        }}
      >
        Every NPTEL assignment, solved and sorted into a practice deck.
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <span style={{ fontSize: 26, color: BRAND.onInkMuted }}>
          Independent study site · Not affiliated with NPTEL
        </span>
        <div style={{ display: "flex", gap: 14 }}>
          {BUBBLES.map(({ id, c }) => (
            <span
              key={id}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                background: c === "c" ? BRAND.accent : c === "f" ? "#3b4a63" : "transparent",
                border: c === "." ? "2px solid #3b4a63" : "none",
              }}
            />
          ))}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        // First is the default for text that names no family.
        { name: "Geist", data: sans, weight: 400, style: "normal" },
        { name: DISPLAY, data: display, weight: 800, style: "normal" },
      ],
    },
  );
}
