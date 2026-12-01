import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";

import { getSession } from "@/auth/server.ts";
import { AppBar } from "@/components/app-bar.tsx";

import { Profile } from "./profile.tsx";
import { signOut } from "./sign-out.ts";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Drillbook progress and study preferences.",
  robots: { index: false, follow: true },
};

export default function ProfilePage() {
  return (
    <>
      <AppBar current="profile" />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-30">
        <Suspense fallback={<Header name={"\u00A0"} initial="" />}>
          <SessionHeader />
        </Suspense>
        <Profile />
      </div>
    </>
  );
}

/** Reads the session, so it streams in behind Suspense while the rest of the page is in the static shell. */
async function SessionHeader() {
  const user = (await getSession())?.user;
  if (user === undefined) {
    return (
      <Header name="Guest" initial="G">
        Not signed in · <Link href="/sign-in">Sign in</Link> to keep your progress
      </Header>
    );
  }
  return (
    <Header name={user.name} initial={user.name.at(0)?.toUpperCase() ?? ""}>
      <form action={signOut}>
        {user.email} ·{" "}
        <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 font-semibold underline">
          Sign out
        </button>
      </form>
    </Header>
  );
}

function Header({ name, initial, children }: { name: string; initial: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col items-center gap-4 text-center">
      <div
        aria-hidden="true"
        className="relative flex size-22 items-center justify-center rounded-full bg-ink font-display text-[32px] font-extrabold text-surface"
      >
        {initial}
        <span className="absolute right-0.5 bottom-0.5 size-[22px] rounded-full border-[3px] border-paper bg-accent" />
      </div>
      <div>
        <h1 className="m-0 font-display text-[clamp(32px,4vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
          {name}
        </h1>
        <div className="min-h-[1.5em] text-[15px] text-ink-muted">{children}</div>
      </div>
    </div>
  );
}
