import type { Response } from "@drillbook/schema/grade";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { DefaultSchedulerCard } from "ts-fsrs";

import { user } from "./auth.ts";
import { courses } from "./courses.ts";
import { questions } from "./questions.ts";

// A signed-in learner's history. Guests practise without any of this being written.

export const attemptMode = pgEnum("attempt_mode", ["practice", "review", "mock"]);

export const mockSessions = pgTable(
  "mock_sessions",
  {
    // Made by the server action, so a session and its attempts go in one batch.
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: text()
      .notNull()
      .references(() => courses.id),
    week: integer().notNull(),
    seconds: integer().notNull(),
    submittedAt: timestamp().defaultNow().notNull(),
    score: doublePrecision().notNull(),
    maxScore: doublePrecision().notNull(),
  },
  (t) => [index().on(t.userId, t.courseId)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    questionId: integer()
      .notNull()
      .references(() => questions.id),
    mode: attemptMode().notNull(),
    // Exactly what was submitted, so a corrected key can re-grade it (upsertWeek in lib/ingest.ts).
    answer: jsonb().$type<Response>().notNull(),
    correct: boolean().notNull(),
    mockSessionId: text().references(() => mockSessions.id, { onDelete: "cascade" }),
    createdAt: timestamp().defaultNow().notNull(),
  },
  (t) => [index().on(t.userId, t.questionId), index().on(t.userId, t.createdAt)],
);

/** The FSRS card fields kept as JSON: everything the scheduler needs that isn't a column. */
export type CardMemory = Omit<DefaultSchedulerCard, "dueAt" | "lastReviewAt" | "state" | "reps" | "lapses">;

// FSRS card per learner and question, made on the first miss: only missed questions come back for review.
export const reviewState = pgTable(
  "review_state",
  {
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    questionId: integer()
      .notNull()
      .references(() => questions.id),
    due: timestamp().notNull(),
    lastReview: timestamp(),
    state: smallint().$type<DefaultSchedulerCard["state"]>().notNull(),
    reps: integer().notNull(),
    lapses: integer().notNull(),
    memory: jsonb().$type<CardMemory>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] }), index().on(t.userId, t.due)],
);
