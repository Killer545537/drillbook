import type { Question } from "@drillbook/schema";
import { sql } from "drizzle-orm";
import { customType, doublePrecision, index, integer, jsonb, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { courses } from "./courses.ts";

// Drizzle has no tsvector column; the value is only ever written as SQL (searchDocument in lib/ingest.ts).
const tsvector = customType<{ data: string }>({ dataType: () => "tsvector" });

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
    // Full-text search: stem (weight A), options (B) and explanations (C), each with its figures' transcriptions.
    // Built by upsertWeek, since transcriptions live in `assets` and a generated column only sees its own row.
    search: tsvector()
      .notNull()
      .default(sql`''::tsvector`),
  },
  (t) => [index().on(t.courseId, t.week), index().using("gin", t.search)],
);
