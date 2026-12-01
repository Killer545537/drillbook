import { Suspense } from "react";

import { Icon } from "@/components/ui/icon.tsx";
import { Logo } from "@/components/ui/logo.tsx";

import { AccountLink } from "./account-link.tsx";
import { CurrentAccountLink, NavLinks, NavLinksView } from "./nav-links.tsx";

/** The app's top bar: logo, sections, the search trigger and the profile avatar. */
export function AppBar() {
  return (
    <header className="border-b border-line-faint bg-surface">
      <nav aria-label="App" className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-5 px-6 py-3">
        <Logo />
        <Suspense fallback={<NavLinksView segment={null} />}>
          <NavLinks />
        </Suspense>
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
        <Suspense fallback={<AccountLink current={false} />}>
          <CurrentAccountLink />
        </Suspense>
      </nav>
    </header>
  );
}
