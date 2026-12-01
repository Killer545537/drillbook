import type { Route } from "next";
import Link from "next/link";

/** Four answer bubbles, one filled orange. `onDark` inverts the tile for ink panels. */
export function LogoMark({ size = 28, onDark = false }: { size?: number; onDark?: boolean }) {
  const tile = onDark ? "var(--surface)" : "var(--ink)";
  const ring = onDark ? "var(--ink)" : "var(--paper)";
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <rect x="1" y="1" width="28" height="28" rx="8" fill={tile} />
      <circle cx="10" cy="10" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
      <circle cx="20" cy="10" r="3.2" fill="var(--accent)" />
      <circle cx="10" cy="20" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3.2" fill="none" stroke={ring} strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({ href = "/", onDark = false, size = 28 }: { href?: Route; onDark?: boolean; size?: number }) {
  return (
    <Link href={href} className={`db-logo no-underline ${onDark ? "db-logo-light" : ""}`}>
      <LogoMark size={size} onDark={onDark} />
      <span className="db-logo-word">Drillbook</span>
    </Link>
  );
}
