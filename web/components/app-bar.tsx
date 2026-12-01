import type { Route } from "next";
import Link from "next/link";

import { Icon } from "./icon.tsx";
import { Logo } from "./logo.tsx";

type Section = "courses" | "review" | "mock" | "profile";

const NAV: { section: Section; href: Route; label: string }[] = [
  { section: "courses", href: "/courses", label: "Courses" },
  { section: "review", href: "/review", label: "Review" },
  { section: "mock", href: "/mock", label: "Mock tests" },
];

/** The app's top bar: logo, sections, the search trigger and the profile avatar. */
export function AppBar({ current }: { current?: Section }) {
  return (
    <header className="border-b border-line-faint bg-surface">
      <nav aria-label="App" className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-5 px-6 py-3">
        <Logo />
        <div className="flex gap-1 text-[15px] font-medium">
          {NAV.map((n) => (
            <Link
              key={n.section}
              href={n.href}
              aria-current={current === n.section ? "page" : undefined}
              className="rounded-sm px-3 py-2.5 text-ink-muted no-underline hover:text-ink aria-[current=page]:bg-panel aria-[current=page]:text-ink"
            >
              {n.label}
            </Link>
          ))}
        </div>
        {/* ponytail: question search arrives with Postgres full-text search (build step 9). */}
        <button
          type="button"
          disabled
          aria-label="Search questions (coming soon)"
          className="ml-auto hidden h-control-sm flex-[0_1_340px] items-center gap-2.5 rounded-md border border-line bg-surface-sunken px-3 text-sm text-ink-subtle md:flex"
        >
          <Icon name="search" />
          Search questions
          <span className="ml-auto rounded-[5px] border border-line bg-surface px-1.5 font-mono text-[11px]">⌘K</span>
        </button>
        <Link
          href="/profile"
          aria-label="Your profile"
          aria-current={current === "profile" ? "page" : undefined}
          className="flex size-10 items-center justify-center rounded-full bg-ink font-mono text-[13px] text-surface no-underline aria-[current=page]:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--accent)] max-md:ml-auto"
        >
          G
        </Link>
      </nav>
    </header>
  );
}
