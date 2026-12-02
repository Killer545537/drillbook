"use client";

import { useSession } from "@/auth/session.ts";
import { AuthLink } from "@/components/auth/auth-link.tsx";
import { SignOutButton } from "@/components/auth/sign-out-button.tsx";
import { buttonClass } from "@/components/ui/button.tsx";

/** The settings tab's account row: who you're signed in as, or the way in for a guest. Study preferences are kept
 * in this browser either way. */
export function AccountSection() {
  const { data, isPending } = useSession();
  const user = data?.user;
  return (
    <section
      aria-labelledby="s-acc"
      className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-line bg-surface p-6"
    >
      <div>
        <h2 id="s-acc" className="m-0 type-title-m text-xl">
          Account
        </h2>
        <div className="min-h-[1.5em] type-body-s text-ink-muted">
          {isPending
            ? ""
            : user === undefined
              ? "You’re browsing as a guest. Preferences are saved in this browser only."
              : `Signed in as ${user.email}. Preferences are saved in this browser.`}
        </div>
      </div>
      {!isPending && (
        <div className="flex flex-wrap gap-2">
          {user === undefined ? (
            <>
              <AuthLink to="/sign-in" className={buttonClass({ variant: "secondary", size: "sm" })}>
                Sign in
              </AuthLink>
              <AuthLink to="/sign-up" className={buttonClass({ variant: "primary", size: "sm" })}>
                Create account
              </AuthLink>
            </>
          ) : (
            <SignOutButton className={buttonClass({ variant: "secondary", size: "sm" })} />
          )}
        </div>
      )}
    </section>
  );
}
