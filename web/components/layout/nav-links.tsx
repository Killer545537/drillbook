"use client";

import type { Route } from "next";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { AccountLink } from "./account-link.tsx";

const NAV: { segment: string; href: Route; label: string }[] = [
  { segment: "courses", href: "/courses", label: "Courses" },
  { segment: "review", href: "/review", label: "Review" },
  { segment: "mock", href: "/mock", label: "Mock tests" },
];

/** The section links, the current one marked. `segment` is the top-level route segment, or null if unknown. */
export function NavLinksView({ segment }: { segment: string | null }) {
  return (
    // Below md the links take their own row under the logo, search and avatar.
    <div className="flex gap-1 text-[15px] font-medium max-md:order-last max-md:w-full">
      {NAV.map((n) => (
        <Link
          key={n.segment}
          href={n.href}
          aria-current={segment === n.segment ? "page" : undefined}
          className="rounded-sm px-3 py-2.5 text-ink-muted no-underline hover:text-ink aria-[current=page]:bg-panel aria-[current=page]:text-ink"
        >
          {n.label}
        </Link>
      ))}
    </div>
  );
}

// The app bar lives in the (app) layout, so it reads the current section from the URL. The hook can suspend while
// a route's params are unknown, so the app bar renders these inside Suspense with the views above as fallbacks.
export function NavLinks() {
  return <NavLinksView segment={useSelectedLayoutSegment()} />;
}

export function CurrentAccountLink() {
  return <AccountLink current={useSelectedLayoutSegment() === "profile"} />;
}
