import { createEnv } from "@t3-oss/env-nextjs";
import { vercel } from "@t3-oss/env-nextjs/presets-zod";
import { z } from "zod";

// Every environment variable the site reads, validated once at startup. See .env.example for what each one is.
// Server-only: nothing here may reach the browser, so there is no client section.
export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    SITE_URL: z.url().optional(),
    ASSETS_URL: z.url().optional(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
  },
  // VERCEL_PROJECT_PRODUCTION_URL and the rest of Vercel's system variables.
  extends: [vercel()],
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
});
