import Link from "next/link";

import { Divider } from "./aside.tsx";
import { GoogleButton } from "./google-button.tsx";
import { AuthPanel } from "./panel.tsx";
import { SignUpForm } from "./sign-up-form.tsx";

export function SignUp() {
  return (
    <AuthPanel
      title="Create your account"
      prompt={
        <>
          Already have one?{" "}
          <Link href="/sign-in" className="font-semibold">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton label="Sign up with Google" />
      <Divider />
      <SignUpForm />
    </AuthPanel>
  );
}
