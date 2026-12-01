"use client";

import Link from "next/link";

import { useSession } from "@/auth/session.ts";

/** The app bar's avatar: the signed-in user's initial, or G for a guest. Client-side, so pages with the app bar
 * stay in the static shell; the session comes from the shared TanStack Query cache. */
export function AccountLink({ current }: { current: boolean }) {
  const { data } = useSession();
  const name = data?.user.name;
  return (
    <Link
      href="/profile"
      aria-label={name === undefined ? "Your profile" : `Your profile (${name})`}
      aria-current={current ? "page" : undefined}
      className="flex size-10 items-center justify-center rounded-full bg-ink font-mono text-[13px] text-surface no-underline aria-[current=page]:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--accent)] max-md:ml-auto"
    >
      {name?.at(0)?.toUpperCase() ?? "G"}
    </Link>
  );
}
