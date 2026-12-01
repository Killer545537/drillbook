import { redirect } from "next/navigation";

import { getSession } from "@/auth/server.ts";

/** Sends a signed-in visitor on to the library. Reads the session, so render it inside its own Suspense boundary:
 * the page around it stays in the static shell. */
export async function RedirectIfSignedIn() {
  if (await getSession()) redirect("/courses");
  return null;
}
