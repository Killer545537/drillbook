import { drizzle } from "drizzle-orm/neon-http";

import { env } from "../env.ts";
import * as schema from "./schema/index.ts";

export const db = drizzle(env.DATABASE_URL, { schema, casing: "snake_case" });
export type Db = typeof db;
