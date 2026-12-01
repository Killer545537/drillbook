"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authClient } from "@/auth/client.ts";
import { sessionQuery } from "@/auth/session.ts";

/** Signs out in the browser so the cached session (and the app bar's avatar) clears with it. */
export function SignOutButton() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const signOut = useMutation({
    mutationFn: () => authClient.signOut(),
    onSuccess: () => {
      queryClient.setQueryData(sessionQuery.queryKey, null);
      router.push("/");
      router.refresh();
    },
  });
  return (
    <button
      type="button"
      disabled={signOut.isPending}
      className="cursor-pointer border-0 bg-transparent p-0 font-semibold underline"
      onClick={() => {
        signOut.mutate();
      }}
    >
      Sign out
    </button>
  );
}
