import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { cacheLife } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db/index.ts";
import * as authSchema from "@/db/schema/auth.ts";
import { env } from "@/env.ts";

// Its tables live in db/schema/auth.ts; regenerate them after adding a plugin (see that file).
export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema: authSchema }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
  },
  // Must stay last: lets Server Actions that call auth.api set cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

/** The signed-in user's session, or null, read fresh on every call. For Server Actions and other checks that decide
 * what a request may do; components render with `getViewer` instead. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** What the UI shows of the signed-in user. */
export type Viewer = { id: string; name: string; email: string };

/** The signed-in user for rendering, or null. Partial Prefetching renders session data into a route's App Shell, and
 * that render cuts off uncached work, which Better Auth's session lookup (a database query and an expiry check
 * against the clock) is. A private cache scope can read the request and is kept per session in the browser, never on
 * the server. Render it inside Suspense. */
export async function getViewer(): Promise<Viewer | null> {
  "use cache: private";
  cacheLife("minutes");
  const user = (await getSession())?.user;
  return user === undefined ? null : { id: user.id, name: user.name, email: user.email };
}
