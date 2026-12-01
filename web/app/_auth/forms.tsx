"use client";

import { useForm, useSelector } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { authClient } from "@/auth/client.ts";
import { sessionQuery } from "@/auth/session.ts";

import { Field, type FieldProps, NewPasswordField, PasswordField, TextInput } from "./fields.tsx";

type AuthResult = { error: { message?: string } | null };

/** Runs a Better Auth call; on success refreshes the cached session and goes to the library. */
function useAuthMutation<T>(call: (values: T) => Promise<AuthResult>) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async (values: T) => {
      const { error } = await call(values);
      if (error !== null) throw new Error(error.message ?? "Something went wrong. Try again.");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries(sessionQuery);
      router.push("/courses");
      router.refresh();
    },
  });
}

type BindableField = {
  // Errors are the Zod issues from the form's schema.
  state: { value: string; meta: { isBlurred: boolean; errors: ({ message: string } | undefined)[] } };
  handleChange: (v: string) => void;
  handleBlur: () => void;
};

/** A TanStack field as input props. The schema runs on every change, so errors always match the current value;
 * they show once the field has lost focus or a submit has been tried, not while someone is still typing. */
function bind(field: BindableField, submitted: boolean): FieldProps {
  const { value, meta } = field.state;
  return {
    value,
    onChange: field.handleChange,
    onBlur: field.handleBlur,
    error: meta.isBlurred || submitted ? meta.errors[0]?.message : undefined,
  };
}

function FormError({ error }: { error: Error | null }) {
  return error === null ? null : (
    <p role="alert" className="m-0 text-sm text-danger-ink">
      {error.message}
    </p>
  );
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="db-btn db-btn-secondary min-h-control-lg"
      onClick={() => {
        void authClient.signIn.social({ provider: "google", callbackURL: "/courses" });
      }}
    >
      {label}
    </button>
  );
}

const signInSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export function SignInForm() {
  const signIn = useAuthMutation((v: z.infer<typeof signInSchema>) =>
    authClient.signIn.email({ email: v.email, password: v.password, rememberMe: v.remember }),
  );
  const form = useForm({
    defaultValues: { email: "", password: "", remember: true },
    validators: { onChange: signInSchema },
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
        {(field) => (
          <Field id="si-email" label="Email" error={bind(field, submitted).error}>
            <TextInput
              {...bind(field, submitted)}
              id="si-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <Field id="si-pw" label="Password" error={bind(field, submitted).error}>
            <PasswordField
              {...bind(field, submitted)}
              id="si-pw"
              autoComplete="current-password"
              placeholder="Your password"
            />
          </Field>
        )}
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
      <button type="submit" disabled={busy} className="db-btn db-btn-lg db-btn-primary">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

const signUpSchema = z.object({
  name: z.string().trim().min(1, "Tell us what to call you"),
  email: z.email("Enter a valid email address"),
  // Better Auth's default minimum.
  password: z.string().min(8, "Use at least 8 characters"),
});

export function SignUpForm() {
  const signUp = useAuthMutation((v: z.infer<typeof signUpSchema>) => authClient.signUp.email(v));
  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    validators: { onChange: signUpSchema },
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
        {(field) => (
          <Field id="su-name" label="Name" error={bind(field, submitted).error}>
            <TextInput
              {...bind(field, submitted)}
              id="su-name"
              type="text"
              autoComplete="name"
              placeholder="What should we call you?"
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="email">
        {(field) => (
          <Field id="su-email" label="Email" error={bind(field, submitted).error}>
            <TextInput
              {...bind(field, submitted)}
              id="su-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="password">{(field) => <NewPasswordField {...bind(field, submitted)} />}</form.Field>
      <FormError error={signUp.error} />
      <button type="submit" disabled={busy} className="db-btn db-btn-lg db-btn-primary mt-1">
        {busy ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
