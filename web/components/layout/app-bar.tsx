import { Suspense } from "react";

import { SearchButton } from "@/components/search/search-button.tsx";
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
        <SearchButton />
        <Suspense fallback={<AccountLink current={false} />}>
          <CurrentAccountLink />
        </Suspense>
      </nav>
    </header>
  );
}
