"use client";

import { useForm, useSelector } from "@tanstack/react-form";
import { z } from "zod";

import { authClient } from "@/auth/client.ts";
import { Button } from "@/components/ui/button.tsx";
import { Field } from "@/components/ui/field.tsx";
import { Input, PasswordInput } from "@/components/ui/input.tsx";

import { bind, FormError, useAuthMutation } from "./form.tsx";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export function SignInForm() {
  const signIn = useAuthMutation((v: z.infer<typeof schema>) =>
    authClient.signIn.email({ email: v.email, password: v.password, rememberMe: v.remember }),
  );
  const form = useForm({
    defaultValues: { email: "", password: "", remember: true },
    validators: { onChange: schema },
    // The mutation holds the pending state and the error the form shows.
    onSubmit: ({ value }) => {
      signIn.mutate(value);
    },
  });
  const submitted = useSelector(form.store, (state) => state.submissionAttempts > 0);
  const busy = signIn.isPending || signIn.isSuccess;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="email">
        {(field) => {
          const { error, input } = bind("si-email", field, submitted);
          return (
            <Field id={input.id} label="Email" error={error}>
              <Input {...input} type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
          );
        }}
      </form.Field>
      <form.Field name="password">
        {(field) => {
          const { error, input } = bind("si-pw", field, submitted);
          return (
            <Field id={input.id} label="Password" error={error}>
              <PasswordInput {...input} autoComplete="current-password" placeholder="Your password" />
            </Field>
          );
        }}
      </form.Field>
      <form.Field name="remember">
        {(field) => (
          <label className="flex min-h-control-md cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={field.state.value}
              onChange={(e) => {
                field.handleChange(e.target.checked);
              }}
              className="m-0 size-[18px] accent-ink"
            />
            Keep me signed in
          </label>
        )}
      </form.Field>
      <FormError error={signIn.error} />
      <Button type="submit" variant="primary" size="lg" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
