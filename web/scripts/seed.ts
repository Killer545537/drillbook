// Loads db/courses.ts and every hand-written week in ingest/evals/. Safe to re-run: unchanged rows stay untouched.
import { globSync, readFileSync } from "node:fs";

import { sql } from "drizzle-orm";

import { COURSES, RUNS } from "../db/courses.ts";
import { db } from "../db/index.ts";
import { courseRuns, courses } from "../db/schema/courses.ts";
import { upsertWeek } from "../lib/ingest.ts";

const take = (column: string) => sql.raw(`excluded.${column}`);

await db.batch([
  db
    .insert(courses)
    .values(COURSES)
    .onConflictDoUpdate({
      target: courses.id,
      set: {
        title: take("title"),
        discipline: take("discipline"),
        weeks: take("weeks"),
        instructor: take("instructor"),
        institute: take("institute"),
        nptelUrl: take("nptel_url"),
      },
    }),
  db
    .insert(courseRuns)
    .values(RUNS)
    .onConflictDoUpdate({ target: courseRuns.id, set: { courseId: take("course_id"), term: take("term") } }),
]);

const evals = new URL("../../ingest/evals/", import.meta.url);
const files = globSync("*/w*/questions.json", { cwd: evals });
const results = await Promise.all(
  files.map(async (file) => [file, await upsertWeek(db, JSON.parse(readFileSync(new URL(file, evals), "utf8")))]),
);
console.table(Object.fromEntries(results));
