import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const courses = pgTable("courses", {
  // NPTEL course number, stable across runs, e.g. 106106231
  id: text().primaryKey(),
  title: text().notNull(),
  discipline: text().notNull(),
  weeks: integer().notNull(),
  instructor: text().notNull(),
  institute: text().notNull(),
  nptelUrl: text().notNull(),
});

export const courseRuns = pgTable("course_runs", {
  // NPTEL run id, e.g. noc26_cs173
  id: text().primaryKey(),
  courseId: text()
    .notNull()
    .references(() => courses.id),
  term: text().notNull(),
});
