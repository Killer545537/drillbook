import Link from "next/link";

import { Divider } from "./aside.tsx";
import { GoogleButton } from "./google-button.tsx";
import { AuthPanel } from "./panel.tsx";
import { SignInForm } from "./sign-in-form.tsx";

export function SignIn() {
  return (
    <AuthPanel
      title="Sign in"
      prompt={
        <>
          New to Drillbook?{" "}
          <Link href="/sign-up" className="font-semibold">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <Divider />
      <SignInForm />
    </AuthPanel>
  );
}
