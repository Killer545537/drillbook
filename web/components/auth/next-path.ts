import { safeNext } from "@/lib/route.ts";

/** Where to go after signing in: the page's `?next=`, if it is a same-site path. Browser only; read at the moment of
 * use, so the sign-in pages need no search-params hook (and no Suspense around one). */
export const nextPath = () => safeNext(new URLSearchParams(window.location.search).get("next"));
