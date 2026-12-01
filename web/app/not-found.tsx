import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button.tsx";
import { LogoMark } from "@/components/ui/logo.tsx";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[560px] flex-col items-center justify-center gap-6 px-6 text-center">
      <LogoMark size={48} />
      <div className="db-bubbles db-bubbles-md" aria-hidden="true">
        <span className="db-bubble" />
        <span className="db-bubble db-bubble-wrong" />
        <span className="db-bubble" />
        <span className="db-bubble" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="type-mono-label text-ink-subtle">404 · Page not found</span>
        <h1 className="m-0 type-display-m">Not on this answer sheet.</h1>
        <p className="m-0 text-ink-muted">The page you followed doesn’t exist, or the week hasn’t been added yet.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <ButtonLink href="/courses" variant="primary" size="lg">
          Browse courses
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="lg">
          Home
        </ButtonLink>
      </div>
    </main>
  );
}
