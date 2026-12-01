import Link from "next/link";

import { ButtonLink } from "@/components/ui/button.tsx";
import { Logo } from "@/components/ui/logo.tsx";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line-faint bg-paper">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-3.5"
      >
        <Logo href="#top" size={30} />
        <div className="hidden gap-7 text-[15px] font-medium min-[960px]:flex">
          <a className="text-ink-muted no-underline hover:text-ink" href="#how">
            How it works
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#try">
            Try a question
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#features">
            Features
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#faq">
            FAQ
          </a>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            className="px-1.5 py-2.5 text-[15px] font-medium text-ink-muted no-underline hover:text-ink"
            href="/sign-in"
          >
            Sign in
          </Link>
          <ButtonLink variant="primary" size="md" className="rounded-md" href="/courses">
            Browse courses
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
