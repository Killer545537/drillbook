import type { Metadata } from "next";
import { Suspense } from "react";

import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in.tsx";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** Sign-in and sign-up: the dark aside and the form column side by side. A signed-in visitor goes straight on to
 * the library; that check reads the session, so it streams in behind Suspense while the page stays static. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      {children}
    </div>
  );
}
