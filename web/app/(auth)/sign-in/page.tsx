import type { Metadata } from "next";

import { SignInAside } from "@/components/auth/aside.tsx";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in.tsx";
import { SignIn } from "@/components/auth/sign-in.tsx";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Drillbook to keep your progress, mistake ledger and mock-test scores.",
};

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <RedirectIfSignedIn searchParams={searchParams} />
      <SignInAside />
      <SignIn />
    </>
  );
}
