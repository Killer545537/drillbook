import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL;
if (url === undefined) throw new Error("DATABASE_URL is not set (web/.env.local)");

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  casing: "snake_case",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
