"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authClient } from "@/auth/client.ts";
import { sessionQuery } from "@/auth/session.ts";

/** Signs out in the browser so the cached session (and the app bar's avatar) clears with it. Looks like an inline
 * link unless given a `className`. */
export function SignOutButton({ className }: { className?: string }) {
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
      className={className ?? "cursor-pointer border-0 bg-transparent p-0 font-semibold underline"}
      onClick={() => {
        signOut.mutate();
      }}
    >
      Sign out
    </button>
  );
}
