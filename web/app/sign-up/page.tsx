import type { Metadata } from "next";
import Link from "next/link";

import { AuthAside, Benefits, Divider } from "../_auth/aside.tsx";
import { NewPasswordField } from "../_auth/fields.tsx";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Drillbook account to save your progress across every NPTEL course you study.",
  robots: { index: false, follow: true },
};

const BENEFITS = [
  "A mistake ledger that brings back what you miss",
  "Week-by-week progress for every course you study",
  "Timed mock tests with your past scores",
];

// ponytail: the layout only, like sign-in. Accounts arrive with BetterAuth in build step 9.
export default function SignUp() {
  return (
    <div className="flex min-h-screen flex-wrap">
      <AuthAside title="Save your progress across every course.">
        <Benefits items={BENEFITS} />
      </AuthAside>
      <main className="flex flex-[1_1_520px] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-[400px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 font-display text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em]">
              Create your account
            </h1>
            <p className="m-0 text-ink-muted">
              Already have one?{" "}
              <Link href="/sign-in" className="font-semibold">
                Sign in
              </Link>
            </p>
          </div>
          <Link href="/courses" className="db-btn db-btn-secondary min-h-control-lg">
            Sign up with Google
          </Link>
          <Divider />
          <div className="flex flex-col gap-4">
            <div className="db-field">
              <label htmlFor="su-name" className="db-field-label">
                Name
              </label>
              <input
                id="su-name"
                className="db-input"
                type="text"
                autoComplete="name"
                placeholder="What should we call you?"
              />
            </div>
            <div className="db-field">
              <label htmlFor="su-email" className="db-field-label">
                Email
              </label>
              <input
                id="su-email"
                className="db-input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
            <NewPasswordField />
            <Link href="/courses" className="db-btn db-btn-lg db-btn-primary mt-1">
              Create account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
