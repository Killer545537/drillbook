import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";

import { db } from "@/db/index.ts";
import * as schema from "@/db/schema.ts";

function env(name: string) {
  const value = process.env[name];
  if (value === undefined || value === "") throw new Error(`${name} is not set (web/.env.local)`);
  return value;
}

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read by Better Auth itself.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: { clientId: env("GOOGLE_CLIENT_ID"), clientSecret: env("GOOGLE_CLIENT_SECRET") },
  },
  // Must stay last: lets Server Actions that call auth.api set cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

/** The signed-in user's session, or null. Reading headers makes the calling page dynamic. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
