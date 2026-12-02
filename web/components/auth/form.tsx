"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { sessionQuery } from "@/auth/session.ts";
import { errorId } from "@/components/ui/field.tsx";

import { nextPath } from "./next-path.ts";

type AuthResult = { error: { message?: string } | null };

/** Runs a Better Auth call; on success refreshes the cached session and goes to the library. */
export function useAuthMutation<T>(call: (values: T) => Promise<AuthResult>) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async (values: T) => {
      const { error } = await call(values);
      if (error !== null) throw new Error(error.message ?? "Something went wrong. Try again.");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries(sessionQuery);
      router.push(nextPath() ?? "/courses");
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

/** A TanStack field as the props of the input with this `id`, plus the error to show in its <Field>. The schema
 * runs on every change, so errors always match the current value; they show once the field has lost focus or a
 * submit has been tried, not while someone is still typing. */
export function bind(id: string, field: BindableField, submitted: boolean) {
  const { value, meta } = field.state;
  const error = meta.isBlurred || submitted ? meta.errors[0]?.message : undefined;
  return {
    error,
    input: {
      id,
      value,
      onChange: (e: { target: { value: string } }) => {
        field.handleChange(e.target.value);
      },
      onBlur: field.handleBlur,
      "aria-invalid": error !== undefined,
      "aria-describedby": error === undefined ? undefined : errorId(id),
    },
  };
}

export function FormError({ error }: { error: Error | null }) {
  return error === null ? null : (
    <p role="alert" className="m-0 text-sm text-danger-ink">
      {error.message}
    </p>
  );
}
