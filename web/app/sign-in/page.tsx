import type { Metadata } from "next";
import Link from "next/link";

import { AuthAside, BubbleSheet, Divider } from "../_auth/aside.tsx";
import { PasswordField } from "../_auth/fields.tsx";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Drillbook to keep your progress, mistake ledger and mock-test scores.",
  robots: { index: false, follow: true },
};

// ponytail: the layout only. BetterAuth with Google arrives in build step 9; until then the buttons go to the
// library and nothing typed here leaves the page (no <form>, so Enter can't submit it anywhere).
export default function SignIn() {
  return (
    <div className="flex min-h-screen flex-wrap">
      <AuthAside title="Pick up exactly where you left off.">
        <p className="m-0 text-[17px] text-on-ink-muted">
          Your progress, mistake ledger and mock-test history are waiting for you.
        </p>
        <BubbleSheet />
      </AuthAside>
      <main className="flex flex-[1_1_520px] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-[400px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 font-display text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em]">Sign in</h1>
            <p className="m-0 text-ink-muted">
              New to Drillbook?{" "}
              <Link href="/sign-up" className="font-semibold">
                Create an account
              </Link>
            </p>
          </div>
          <Link href="/courses" className="db-btn db-btn-secondary min-h-control-lg">
            Continue with Google
          </Link>
          <Divider />
          <div className="flex flex-col gap-4">
            <div className="db-field">
              <label htmlFor="si-email" className="db-field-label">
                Email
              </label>
              <input
                id="si-email"
                className="db-input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
            <div className="db-field">
              <div className="flex items-baseline justify-between">
                <label htmlFor="si-pw" className="db-field-label">
                  Password
                </label>
              </div>
              <PasswordField id="si-pw" autoComplete="current-password" placeholder="Your password" />
            </div>
            <label className="flex min-h-control-md cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
              <input type="checkbox" defaultChecked className="m-0 size-[18px] accent-ink" />
              Keep me signed in
            </label>
            <Link href="/courses" className="db-btn db-btn-lg db-btn-primary">
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
