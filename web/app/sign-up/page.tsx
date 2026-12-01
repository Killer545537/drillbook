import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth.ts";

import { AuthAside, Benefits, Divider } from "../_auth/aside.tsx";
import { GoogleButton, SignUpForm } from "../_auth/forms.tsx";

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

export default async function SignUp() {
  if (await getSession()) redirect("/courses");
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
          <GoogleButton label="Sign up with Google" />
          <Divider />
          <SignUpForm />
        </div>
      </main>
    </div>
  );
}
