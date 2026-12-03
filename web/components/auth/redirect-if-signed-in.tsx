import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getViewer } from "@/auth/server.ts";
import { safeNext } from "@/lib/route.ts";

type Params = PageProps<"/sign-in">["searchParams"];

async function Redirect({ searchParams }: { searchParams: Params }) {
  const [viewer, { next }] = await Promise.all([getViewer(), searchParams]);
  if (viewer !== null) redirect(safeNext(typeof next === "string" ? next : null) ?? "/courses");
  return null;
}

/** Sends a signed-in visitor on to `?next=` if it is a same-site path, else to the library. Reads the session and
 * the URL, so it streams in behind its own Suspense boundary while the page around it stays in the static shell. */
export function RedirectIfSignedIn({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense>
      <Redirect searchParams={searchParams} />
    </Suspense>
  );
}
