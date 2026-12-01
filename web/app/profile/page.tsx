import type { Metadata } from "next";
import Link from "next/link";

import { AppBar } from "@/components/app-bar.tsx";
import { getSession } from "@/lib/auth.ts";

import { Profile } from "./profile.tsx";
import { signOut } from "./sign-out.ts";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Drillbook progress and study preferences.",
  robots: { index: false, follow: true },
};

export default async function ProfilePage() {
  const user = (await getSession())?.user;
  return (
    <>
      <AppBar current="profile" />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-30">
        <div className="mb-6 flex flex-col items-center gap-4 text-center">
          <div
            aria-hidden="true"
            className="relative flex size-22 items-center justify-center rounded-full bg-ink font-display text-[32px] font-extrabold text-surface"
          >
            {user?.name.at(0)?.toUpperCase() ?? "G"}
            <span className="absolute right-0.5 bottom-0.5 size-[22px] rounded-full border-[3px] border-paper bg-accent" />
          </div>
          <div>
            <h1 className="m-0 font-display text-[clamp(32px,4vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
              {user?.name ?? "Guest"}
            </h1>
            {user ? (
              <form action={signOut} className="text-[15px] text-ink-muted">
                {user.email} ·{" "}
                <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 font-semibold underline">
                  Sign out
                </button>
              </form>
            ) : (
              <div className="text-[15px] text-ink-muted">
                Not signed in · <Link href="/sign-in">Sign in</Link> to keep your progress
              </div>
            )}
          </div>
        </div>
        <Profile />
      </div>
    </>
  );
}
