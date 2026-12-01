import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth.ts";

import { AuthAside, BubbleSheet, Divider } from "../_auth/aside.tsx";
import { GoogleButton, SignInForm } from "../_auth/forms.tsx";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Drillbook to keep your progress, mistake ledger and mock-test scores.",
  robots: { index: false, follow: true },
};

export default async function SignIn() {
  if (await getSession()) redirect("/courses");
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
          <GoogleButton label="Continue with Google" />
          <Divider />
          <SignInForm />
        </div>
      </main>
    </div>
  );
}
