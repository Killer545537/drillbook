import { Divider } from "./aside.tsx";
import { AuthLink } from "./auth-link.tsx";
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
          <AuthLink to="/sign-up" className="font-semibold">
            Create an account
          </AuthLink>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <Divider />
      <SignInForm />
    </AuthPanel>
  );
}
