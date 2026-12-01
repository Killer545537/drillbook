import { defineConfig } from "drizzle-kit";

import { env } from "./env.ts";

// The justfile's db recipes load .env.local into Node before drizzle-kit reads this file.
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  casing: "snake_case",
  dbCredentials: { url: env.DATABASE_URL },
});
