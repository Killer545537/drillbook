import type { Question } from "@drillbook/schema";
import { doublePrecision, index, integer, jsonb, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { courses } from "./courses.ts";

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
    // sha256 of [courseId, type, stem, options]: a re-ingest with a new explanation updates the row, it doesn't add one.
    contentHash: text().notNull().unique(),
    // Runs whose latest ingest of this week included the question. Empty means retired: hidden, kept for attempts.
    seenInRuns: text().array().notNull().default([]),
  },
  (t) => [index().on(t.courseId, t.week)],
);
