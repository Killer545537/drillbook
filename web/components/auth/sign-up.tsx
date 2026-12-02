import { Divider } from "./aside.tsx";
import { AuthLink } from "./auth-link.tsx";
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
          <AuthLink to="/sign-in" className="font-semibold">
            Sign in
          </AuthLink>
        </>
      }
    >
      <GoogleButton label="Sign up with Google" />
      <Divider />
      <SignUpForm />
    </AuthPanel>
  );
}
