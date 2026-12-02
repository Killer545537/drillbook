import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

// The only place that reads process.env: everything else imports `env` from here. See .env.example for what each
// variable is. Every variable is server-only; a browser one goes in `client` with a NEXT_PUBLIC_ prefix.
export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    SITE_URL: z.url().optional(),
    // The R2 public URL (r2.dev for now, a custom domain at deploy). A trailing slash is dropped.
    ASSETS_URL: z
      .url()
      .transform((url) => url.replace(/\/+$/u, ""))
      .optional(),

    BETTER_AUTH_SECRET: z.string().min(32),
    // Bearer token drill push sends to POST /api/ingest; unset, the endpoint refuses every request.
    INGEST_TOKEN: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.url(),

    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),

    // Set by Vercel: the production domain, without https://.
    VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
  },
  client: {},
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    SITE_URL: process.env.SITE_URL,
    ASSETS_URL: process.env.ASSETS_URL,

    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    INGEST_TOKEN: process.env.INGEST_TOKEN,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,

    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  },
  // A blank line in .env.local (SITE_URL=) means unset, not an empty string.
  emptyStringAsUndefined: true,
});
