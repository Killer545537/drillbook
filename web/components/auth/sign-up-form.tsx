"use client";

import { useForm, useSelector } from "@tanstack/react-form";
import { z } from "zod";

import { authClient } from "@/auth/client.ts";
import { Button } from "@/components/ui/button.tsx";
import { Field } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";

import { bind, FormError, useAuthMutation } from "./form.tsx";
import { NewPasswordField } from "./new-password-field.tsx";

const schema = z.object({
  name: z.string().trim().min(1, "Tell us what to call you"),
  email: z.email("Enter a valid email address"),
  // Better Auth's default minimum.
  password: z.string().min(8, "Use at least 8 characters"),
});

export function SignUpForm() {
  const signUp = useAuthMutation((v: z.infer<typeof schema>) => authClient.signUp.email(v));
  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    validators: { onChange: schema },
    // The mutation holds the pending state and the error the form shows.
    onSubmit: ({ value }) => {
      signUp.mutate(value);
    },
  });
  const submitted = useSelector(form.store, (state) => state.submissionAttempts > 0);
  const busy = signUp.isPending || signUp.isSuccess;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="name">
        {(field) => {
          const { error, input } = bind("su-name", field, submitted);
          return (
            <Field id={input.id} label="Name" error={error}>
              <Input {...input} type="text" autoComplete="name" placeholder="What should we call you?" />
            </Field>
          );
        }}
      </form.Field>
      <form.Field name="email">
        {(field) => {
          const { error, input } = bind("su-email", field, submitted);
          return (
            <Field id={input.id} label="Email" error={error}>
              <Input {...input} type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
          );
        }}
      </form.Field>
      <form.Field name="password">{(field) => <NewPasswordField {...bind("su-pw", field, submitted)} />}</form.Field>
      <FormError error={signUp.error} />
      <Button type="submit" variant="primary" size="lg" className="mt-1" disabled={busy}>
        {busy ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
