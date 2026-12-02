import { Suspense } from "react";

import { SearchButton } from "@/components/search/search-button.tsx";
import { Logo } from "@/components/ui/logo.tsx";

import { AccountLink } from "./account-link.tsx";
import { CurrentAccountLink, NavLinks, NavLinksView } from "./nav-links.tsx";

// Wide screens show the links after the logo; below md they take their own row under the logo, search and avatar.
// The bar renders them in both places, one hidden at each size, so the tab order always follows the screen (CSS
// `order` would move them on screen but not for the keyboard).
function Links({ className }: { className: string }) {
  return (
    <Suspense fallback={<NavLinksView segment={null} className={className} />}>
      <NavLinks className={className} />
    </Suspense>
  );
}

/** The app's top bar: logo, sections, the search trigger and the profile avatar. */
export function AppBar() {
  return (
    <header className="border-b border-line-faint bg-surface">
      <nav aria-label="App" className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-5 px-6 py-3">
        <Logo />
        <Links className="flex max-md:hidden" />
        <SearchButton />
        <Suspense fallback={<AccountLink current={false} />}>
          <CurrentAccountLink />
        </Suspense>
        <Links className="hidden w-full max-md:flex" />
      </nav>
    </header>
  );
}
