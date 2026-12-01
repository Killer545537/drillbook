import { and, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/db/index.ts";
import { reviewState } from "@/db/schema/progress.ts";

import { nextReview } from "./fsrs.ts";

export type Graded = { questionId: number; response: string | readonly string[] | number; correct: boolean };

/** The review-state rows these answers produce: a miss schedules the question, any answer to a scheduled question
 * moves its card on. Empty when none of them touch the ledger. */
export async function reviewRows(userId: string, graded: Graded[], now: Date) {
  const ids = graded.map((g) => g.questionId);
  const previous = await db
    .select()
    .from(reviewState)
    .where(and(eq(reviewState.userId, userId), inArray(reviewState.questionId, ids)));
  const byId = new Map(previous.map((r) => [r.questionId, r]));
  const touched = graded.filter((g) => byId.has(g.questionId) || !g.correct);
  return Promise.all(
    touched.map(async (g) =>
      Object.assign({ userId, questionId: g.questionId }, await nextReview(byId.get(g.questionId), g.correct, now)),
    ),
  );
}

// Not async on purpose: an async function would await (and so run) the builder instead of handing it to a batch.
export const upsertReviews = (rows: Awaited<ReturnType<typeof reviewRows>>) =>
  db
    .insert(reviewState)
    .values(rows)
    .onConflictDoUpdate({
      target: [reviewState.userId, reviewState.questionId],
      set: {
        due: sql`excluded.due`,
        lastReview: sql`excluded.last_review`,
        state: sql`excluded.state`,
        reps: sql`excluded.reps`,
        lapses: sql`excluded.lapses`,
        memory: sql`excluded.memory`,
      },
    });
