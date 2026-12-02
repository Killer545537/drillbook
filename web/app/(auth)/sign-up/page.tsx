import type { Metadata } from "next";

import { SignUpAside } from "@/components/auth/aside.tsx";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in.tsx";
import { SignUp } from "@/components/auth/sign-up.tsx";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Drillbook account to save your progress across every NPTEL course you study.",
};

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <>
      <RedirectIfSignedIn searchParams={searchParams} />
      <SignUpAside />
      <SignUp />
    </>
  );
}
