import { queryOptions, useQuery } from "@tanstack/react-query";

import { authClient } from "./client.ts";

/** The signed-in session in the browser, shared through TanStack Query so the app bar, forms and sign-out agree.
 * Sign-in and sign-out update this entry; the server reads the session itself (getSession in ./server.ts). */
export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error !== null) throw new Error(error.message ?? "Couldn't load your session");
    return data;
  },
  // A session lasts days; refetching on window focus (TanStack's default) still catches a sign-out in another tab.
  staleTime: 5 * 60 * 1000,
});

export const useSession = () => useQuery(sessionQuery);

/** Whether someone is signed in, once the browser knows. While the session loads it is "loading": treat that as
 * neither, so nothing guest-only flashes for a signed-in learner and nothing of theirs is dropped. */
export function useAuthState(): "loading" | "guest" | "signed-in" {
  const { data, isPending } = useSession();
  if (isPending) return "loading";
  return (data ?? null) === null ? "guest" : "signed-in";
}
