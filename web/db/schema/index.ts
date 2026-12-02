// Every table, for drizzle() in db/index.ts and for drizzle-kit. Import a table from its own file elsewhere.
// Columns are camelCase here and snake_case in Postgres (`casing: "snake_case"` in db/index.ts and drizzle.config.ts).

export * from "./assets.ts";
export * from "./auth.ts";
export * from "./courses.ts";
export * from "./progress.ts";
export * from "./questions.ts";
export * from "./sources.ts";
