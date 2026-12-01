import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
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

/** The signed-in user's session, or null. Reading headers makes the calling page dynamic. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
