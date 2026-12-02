"use client";

import { useSession } from "@/auth/session.ts";
import { AuthLink } from "@/components/auth/auth-link.tsx";
import { AccountLink } from "@/components/layout/account-link.tsx";

/** "Sign in" for a guest, your avatar for a signed-in learner, nothing while the session loads (so a signed-in
 * learner never sees "Sign in" flash). */
export function NavAccount() {
  const { data, isPending } = useSession();
  if (isPending) return null;
  if (data?.user !== undefined) return <AccountLink current={false} />;
  return (
    <AuthLink
      to="/sign-in"
      className="px-1.5 py-2.5 text-[15px] font-medium text-ink-muted no-underline hover:text-ink"
    >
      Sign in
    </AuthLink>
  );
}
