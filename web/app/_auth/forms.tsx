"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";

import { authClient } from "@/lib/auth-client.ts";

import { NewPasswordField, PasswordField } from "./fields.tsx";

const HOME = "/courses";

/** Pending flag, error message and a submit wrapper shared by both forms. */
function useSubmit(run: (data: FormData) => Promise<{ error: { message?: string } | null }>) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const res = await run(new FormData(e.currentTarget));
    if (res.error === null) {
      router.push(HOME);
      router.refresh();
      return;
    }
    setError(res.error.message ?? "Something went wrong. Try again.");
    setPending(false);
  }
  return { pending, error, onSubmit };
}

function text(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="db-btn db-btn-secondary min-h-control-lg"
      onClick={() => {
        void authClient.signIn.social({ provider: "google", callbackURL: HOME });
      }}
    >
      {label}
    </button>
  );
}

function FormError({ message }: { message: string }) {
  return message === "" ? null : (
    <p role="alert" className="m-0 text-sm text-danger-ink">
      {message}
    </p>
  );
}

export function SignInForm() {
  const { pending, error, onSubmit } = useSubmit((data) =>
    authClient.signIn.email({
      email: text(data, "email"),
      password: text(data, "password"),
      rememberMe: data.get("remember") !== null,
    }),
  );
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => void onSubmit(e)}>
      <div className="db-field">
        <label htmlFor="si-email" className="db-field-label">
          Email
        </label>
        <input
          id="si-email"
          name="email"
          className="db-input"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div className="db-field">
        <label htmlFor="si-pw" className="db-field-label">
          Password
        </label>
        <PasswordField id="si-pw" name="password" autoComplete="current-password" placeholder="Your password" />
      </div>
      <label className="flex min-h-control-md cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
        <input type="checkbox" name="remember" defaultChecked className="m-0 size-[18px] accent-ink" />
        Keep me signed in
      </label>
      <FormError message={error} />
      <button type="submit" disabled={pending} className="db-btn db-btn-lg db-btn-primary">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function SignUpForm() {
  const { pending, error, onSubmit } = useSubmit((data) =>
    authClient.signUp.email({ name: text(data, "name"), email: text(data, "email"), password: text(data, "password") }),
  );
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => void onSubmit(e)}>
      <div className="db-field">
        <label htmlFor="su-name" className="db-field-label">
          Name
        </label>
        <input
          id="su-name"
          name="name"
          className="db-input"
          type="text"
          required
          autoComplete="name"
          placeholder="What should we call you?"
        />
      </div>
      <div className="db-field">
        <label htmlFor="su-email" className="db-field-label">
          Email
        </label>
        <input
          id="su-email"
          name="email"
          className="db-input"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <NewPasswordField />
      <FormError message={error} />
      <button type="submit" disabled={pending} className="db-btn db-btn-lg db-btn-primary mt-1">
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
