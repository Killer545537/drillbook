import type { Question } from "@drillbook/schema";
import { doublePrecision, index, integer, jsonb, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

// Columns are camelCase here and snake_case in Postgres (`casing: "snake_case"` in db/index.ts and drizzle.config.ts).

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

export const questionType = pgEnum("question_type", ["mcq", "msq", "numeric"]);

export const questions = pgTable(
  "questions",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    courseId: text()
      .notNull()
      .references(() => courses.id),
    week: integer().notNull(),
    num: integer().notNull(),
    type: questionType().notNull(),
    marks: doublePrecision().notNull(),
    stemMd: text().notNull(),
    options: jsonb().$type<Question["options"]>(),
    answer: jsonb().$type<Question["answer"]>().notNull(),
    explanationOfficial: text(),
    explanationGenerated: text(),
    sourcePage: integer().notNull(),
    // sha256 of [courseId, type, stem, options]: a corrected key or explanation updates the row, it doesn't add one.
    contentHash: text().notNull().unique(),
    // Runs whose latest ingest of this week included the question. Empty means retired: hidden, kept for attempts.
    seenInRuns: text().array().notNull().default([]),
  },
  (t) => [index().on(t.courseId, t.week)],
);

export const assetKind = pgEnum("asset_kind", ["text", "diagram", "mixed"]);

export const assets = pgTable("assets", {
  // The bytes live in R2 at assets/{sha256}.webp.
  sha256: text().primaryKey(),
  kind: assetKind().notNull(),
  text: text().notNull(),
  width: integer().notNull(),
  height: integer().notNull(),
});
